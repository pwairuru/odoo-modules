import { url } from '@web/core/utils/urls';
import { useService } from '@web/core/utils/hooks';
import { user } from '@web/core/user';

import { Component, onWillUnmount, useState } from '@odoo/owl';

/**
 * Sidebar listing the installed apps, with an optional company footer image.
 *
 * On touch-only devices (`hover: none`) the first tap on an app icon
 * expands the hover overlay and locks it open without navigating, so
 * touch users can reach the app names; a second tap opens the app and a
 * tap outside the sidebar collapses the overlay. Mouse/keyboard behavior
 * is unchanged (CSS `:hover`/`:focus-within`, single click opens).
 */
export class AppsBar extends Component {
    static template = 'muk_web_appsbar.AppsBar';
    setup() {
        this.appMenuService = useService('app_menu');
        if (user.activeCompany.has_appsbar_image) {
            this.sidebarImageUrl = url('/web/image', {
                model: 'res.company',
                field: 'appbar_image',
                id: user.activeCompany.id,
            });
        }
        this.state = useState({ expanded: false });
        this.touchMedia = window.matchMedia('(hover: none)');
        this.onTouchMediaChange = (event) => {
            if (!event.matches) {
                this.state.expanded = false;
            }
        };
        if (typeof this.touchMedia.addEventListener === 'function') {
            this.touchMedia.addEventListener('change', this.onTouchMediaChange);
        } else if (typeof this.touchMedia.addListener === 'function') {
            this.touchMedia.addListener(this.onTouchMediaChange);
        }
        this.onDocumentPointerDown = (event) => {
            if (this.state.expanded && !event.target.closest?.('.mk_apps_sidebar_panel')) {
                this.state.expanded = false;
            }
        };
        document.addEventListener('pointerdown', this.onDocumentPointerDown);
        onWillUnmount(() => {
            document.removeEventListener('pointerdown', this.onDocumentPointerDown);
            if (typeof this.touchMedia.removeEventListener === 'function') {
                this.touchMedia.removeEventListener('change', this.onTouchMediaChange);
            } else if (typeof this.touchMedia.removeListener === 'function') {
                this.touchMedia.removeListener(this.onTouchMediaChange);
            }
        });
    }
    /**
     * Touch-locked overlay state, reflected as `mk_expanded` on the panel.
     */
    get expanded() {
        return this.state.expanded;
    }
    get isTouch() {
        return this.touchMedia.matches;
    }
    /**
     * Touch: first tap expands the overlay without navigating, second tap
     * opens the app. Mouse/keyboard: single click opens as before.
     */
    onAppLinkClick(event, app) {
        event.preventDefault();
        if (this.isTouch && !this.state.expanded) {
            this.state.expanded = true;
            return;
        }
        this.state.expanded = false;
        this.appMenuService.selectApp(app);
    }
}
