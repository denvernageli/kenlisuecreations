/*
  KENLISUE CREATIONS: SHOP SETTINGS
  This is the only file you need to edit for prices, payment and contact info.

  venmo     Your Venmo username, without the @. While it is "", the site takes
            orders but does not show a "Pay with Venmo" button.
  contact   Anything left as "" stays hidden on the site.
  price     A number such as 25 or 12.50. While it is null, the site shows
            "Priced per order" and customers are told you will send a total.

  "Pay with Venmo" appears only when every item in the order has a price and
  the customer is picking up. Everything else waits for you to confirm a total.
*/
window.SHOP = {
  venmo: "larisa-nageli",

  contact: {
    email: "",
    phone: "",
    instagram: "",
    facebook: "https://www.facebook.com/profile.php?id=61591629547293"
  },

  products: [
    // Leather patches
    {
      id: "patch-hat", group: "patches", name: "Leather patch hat", price: null, art: "hat",
      blurb: "A hat with your name, initials or short text on a stitched leather patch.",
      fields: [
        { name: "Patch text", type: "text", max: 18, required: true, preview: "text" },
        { name: "Lettering", type: "select", options: ["Serif", "Script", "Block"], preview: "font" },
        { name: "Patch shape", type: "select", options: ["Rounded", "Rectangle", "Oval"], preview: "shape" },
        { name: "Hat color and style", type: "text", max: 60, hint: "For example, a tan trucker hat" }
      ]
    },
    {
      id: "patch-bag", group: "patches", name: "Zip bag with a name patch", price: null,
      photo: "/assets/img/western-bag-patch.jpg", alt: "Quilted western print zip bag with a leather patch that reads Lindsey",
      blurb: "Quilted print or leather-look, with a leather name patch pressed on.",
      fields: [
        { name: "Patch text", type: "text", max: 18, required: true, preview: "text" },
        { name: "Lettering", type: "select", options: ["Script", "Serif", "Block"], preview: "font" },
        { name: "Bag", type: "select", options: ["Quilted print", "Brown leather-look", "Not sure yet"] }
      ]
    },
    {
      id: "patch-only", group: "patches", name: "Just the patch", price: null, art: "patch",
      blurb: "A finished patch for something you already own. Tell us what it is going on.",
      fields: [
        { name: "Patch text", type: "text", max: 18, required: true, preview: "text" },
        { name: "Lettering", type: "select", options: ["Serif", "Script", "Block"], preview: "font" },
        { name: "Patch shape", type: "select", options: ["Rounded", "Rectangle", "Oval"], preview: "shape" },
        { name: "What is it going on?", type: "text", max: 80 }
      ]
    },

    // Wood
    {
      id: "wood-sign", group: "wood", name: "Name sign", price: null, art: "wood",
      blurb: "A name, a date or a short phrase, cut and engraved in wood.",
      fields: [
        { name: "Sign text", type: "text", max: 24, required: true, preview: "text" },
        { name: "Lettering", type: "select", options: ["Script", "Serif", "Block"], preview: "font" },
        { name: "Approximate size", type: "text", max: 40, hint: "For example, 12 inches wide" }
      ]
    },
    {
      id: "wood-award", group: "wood", name: "Team awards", price: null,
      photo: "/assets/img/wood-award.jpg", alt: "Wood award shaped like a small McDonald's restaurant",
      blurb: "3D wood awards with a title and name engraved on each one. Order one or a full set.",
      fields: [
        { name: "What is the award for?", type: "text", max: 80, required: true },
        { name: "Names and titles", type: "textarea", max: 1500, hint: "One per line. You can also send these later." }
      ]
    },
    {
      id: "wood-custom", group: "wood", name: "Your own wood project", price: null, art: "idea",
      blurb: "Have something else in mind? Describe it and we will tell you if we can make it.",
      fields: [
        { name: "Describe your project", type: "textarea", max: 1500, required: true, hint: "What it is, the size, and any words or pictures on it" }
      ]
    },

    // Apparel
    {
      id: "tee", group: "apparel", name: "Custom t-shirt", price: null, art: "tee",
      blurb: "Kids' and adult sizes with your custom print.",
      fields: [
        { name: "Size", type: "select", options: ["Kids S", "Kids M", "Kids L", "Adult S", "Adult M", "Adult L", "Adult XL", "Adult 2XL"] },
        { name: "Shirt color", type: "text", max: 40, required: true },
        { name: "What goes on it?", type: "textarea", max: 800, required: true }
      ]
    },
    {
      id: "cap", group: "apparel", name: "Printed or embroidered hat", price: null, art: "cap",
      blurb: "Caps and beanies with your name, logo or design.",
      fields: [
        { name: "Style", type: "select", options: ["Cap", "Beanie"] },
        { name: "Hat color", type: "text", max: 40, required: true },
        { name: "What goes on it?", type: "textarea", max: 800, required: true }
      ]
    },
    {
      id: "set", group: "apparel", name: "Matching set", price: null, art: "set",
      blurb: "Coordinated hats and shirts for families, teams and events.",
      fields: [
        { name: "Who is it for?", type: "text", max: 80, required: true },
        { name: "Sizes, colors and design", type: "textarea", max: 1500, required: true }
      ]
    },

    // Cotton candy
    {
      id: "candy-bag", group: "candy", name: "Single bag", price: null, art: "candybag",
      blurb: "One serving. Good for favors and handouts.",
      fields: [
        { name: "Flavor", type: "select", options: ["Strawberry", "Blue Raspberry", "Grape", "Lemonade", "Peach", "Rainbow Mix"] },
        { name: "Label text (optional)", type: "text", max: 60 }
      ]
    },
    {
      id: "candy-tub", group: "candy", name: "Keepsake tub", price: null, art: "candytub",
      blurb: "A resealable tub that keeps it fluffy longer.",
      fields: [
        { name: "Flavor", type: "select", options: ["Strawberry", "Blue Raspberry", "Grape", "Lemonade", "Peach", "Rainbow Mix"] },
        { name: "Label text (optional)", type: "text", max: 60 }
      ]
    },
    {
      id: "candy-party", group: "candy", name: "Party pack", price: null, art: "candyparty",
      blurb: "A big batch for a party, wedding or fundraiser.",
      fields: [
        { name: "Flavors", type: "text", max: 120, required: true },
        { name: "How many servings?", type: "text", max: 40, required: true },
        { name: "Label text (optional)", type: "text", max: 60 }
      ]
    }
  ]
};
