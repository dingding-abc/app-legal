/* The only maintained studio contact & public social links. Run scripts/build-site.cjs after changing them. */
(function (root) {
  'use strict';
  const config = Object.freeze({
    contactEmail: 'daniel.ding117@gmail.com',
    facebookURL: 'https://www.facebook.com/profile.php?id=61597117862548',
  });
  root.SiteConfig = config;
  if (typeof module === 'object' && module.exports) module.exports = config;
})(typeof globalThis !== 'undefined' ? globalThis : this);
