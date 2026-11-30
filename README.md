# LOORCOASTALTHEME-II

Shopify Online Store 2.0 theme based on the supplied Figma storefront. Upload the theme directory as a ZIP or use Shopify CLI. In the theme editor, select a featured collection, configure navigation and fit guide links, and replace the campaign imagery as needed. Product images and prices come from Shopify; example imagery appears until a collection is selected.

## Catalog setup

- Enable **Product type** and the desired product category or product metafield filters in Shopify Search & Discovery. Set the collection’s default sort to **Manually** if it should open on **Featured**.
- Create a storefront-readable **Catalog color pairing** metaobject definition with type `catalog_color_pairing`. Add a required single-line text field with key `color` and a required Color field with key `complementary_color`. Use Color as the entry display name.
- Create one entry per color. For a **Rose Gold** entry, set its handle to `rose-gold`, **Color** to `Rose Gold`, and **Complementary color** to the desired background hex, such as `#f4e7e4`. Set the product’s Color or Colour option value to `Rose Gold`. Keep entries active if the definition supports drafts. The catalog looks up the entry by the handleized variant color and checks that the names match, ignoring case and surrounding whitespace.
- If there is no matching pairing with a complementary color, the catalog uses the existing `custom.catalog_image_backgrounds` product JSON map, then the `custom.catalog_image_background` product color, then `#e2e2e1`.
- Cards read `custom.frame_shape` and `custom.fit`, with fallbacks to product type and Small, Standard, or Large entries in `custom.product_badges`. The overlay uses `custom.badge` or another collection’s title.
- Set **Favorites app proxy path** in the Catalog section once a customer favorites app is installed. The same-origin endpoint must return `{ "productIds": ["123"] }` on GET and accept `{ "productId": "123", "favorite": true }` on POST, returning `{ "favorite": true }` after persistence. The app must verify the Shopify proxy signature, scope reads and writes to the authenticated customer, and prevent shared caching of account responses. The app also provides any customer account page for viewing saved products.
