/** Plain starter text for a Privacy and a Refund page. It is a starting point only, not legal advice. The owner must check and edit it. */
export const starterPrivacy = (name: string, email: string) => `${name} respects your privacy.

What we collect: only what you type into our forms, such as your name, phone number or email and your message or order. We use it to reply to you and to deal with your order.

How we use it: to answer your enquiry, prepare and deliver your order, and keep a record of it. We do not sell your details.

Who sees it: ${name} and the people who help us deliver your order, such as a delivery partner or payment provider.

How long we keep it: only as long as we need it to serve you or as the law requires.

Your choices: you can ask us to see, correct or delete your details at any time${email ? ` by writing to ${email}` : " by contacting us"}.`;
export const starterRefund = (name: string) => `Refunds and returns at ${name}.

If something is wrong with your order, tell us within 7 days of receiving it and we will put it right with a replacement or a refund.

Items must be unused and in their original condition unless they arrived faulty. Made-to-order or perishable items cannot be returned unless they are faulty.

Refunds are paid back the way you paid, after we have checked the item. Delivery fees are not refunded unless the mistake was ours.

To start a return, contact us with your order number and the reason.`;
