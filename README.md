# kenlisuecreations

Makenli and Larisa Nageli's shop: leather patch hats and bags, custom wood projects and apparel, plus a cotton candy booth for events.

Netlify publishes the root of this repo. There is no build step.

## Changing prices, Venmo or contact info

Edit `assets/shop-config.js`. The notes at the top explain each setting.

## How orders work

1. A customer sends an order from `/order`. It arrives in Netlify under **Forms > order**. Form detection must stay on.
2. If every item has a price and the customer is picking up, they get a Venmo button with the total and order number filled in. Otherwise the shop replies with a total first.
3. The website cannot see Venmo. Before making an order, check that the payment arrived, matches the order number and is for the right amount.

Cotton candy is not sold on the site. `/cotton-candy` sends a booth request, which arrives under **Forms > event**.

To get orders and requests by email, add an address in Netlify under **Forms > Submission notifications**.

Netlify can mark a real order as spam, and those do not send an email. Check **Spam submissions** under each form now and then.
