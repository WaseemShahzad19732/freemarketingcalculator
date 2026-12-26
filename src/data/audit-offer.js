/**
 * Free SEO audit offer (src/components/AuditOffer.astro).
 *
 * Requests are sent to Web3Forms, which emails them to the inbox the key was
 * created with. A Web3Forms access key is public by design: it can only send
 * mail to that inbox. While the key is empty the offer is not rendered, so the
 * site never shows a form that cannot deliver.
 */
export const auditFormKey = import.meta.env.PUBLIC_WEB3FORMS_KEY || '';
export const auditFormEndpoint = 'https://api.web3forms.com/submit';
export const contactEmail = 'freemarketingcalculator@gmail.com';
