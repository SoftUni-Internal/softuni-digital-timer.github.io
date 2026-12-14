import {
    manageQueryString,
    setupEvents,
    appendPartnersElements,
} from './utils.js';

import { setupModal } from './modal.js';
import { setupXmas } from './xmas.js';

document.onload = (() => {
    setupEvents();

    appendPartnersElements();

    setupModal();

    manageQueryString(location.search);

    setupXmas();
})();
