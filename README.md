# LOORCOASTALTHEME-II

Shopify Online Store 2.0 theme based on the supplied Figma storefront. Upload the theme directory as a ZIP or use Shopify CLI. In the theme editor, select a featured collection, configure navigation and fit guide links, and replace the campaign imagery as needed. Product images and prices come from Shopify; example imagery appears until a collection is selected.

## Catalog setup

- Enable **Product type** and the desired product category or product metafield filters in Shopify Search & Discovery. Set the collection’s default sort to **Manually** if it should open on **Featured**.
- Cards use variant photos and Shopify option swatches. Set the optional `custom.catalog_image_background` color metafield to match the photo backdrop where a photo leaves space inside the 4:5 frame.
- Cards read `custom.frame_shape` and `custom.fit`, with fallbacks to product type and Small, Standard, or Large entries in `custom.product_badges`. The overlay uses `custom.badge` or another collection’s title.
- Set **Favorites app proxy path** in the Catalog section once a customer favorites app is installed. The same-origin endpoint must return `{ "productIds": ["123"] }` on GET and accept `{ "productId": "123", "favorite": true }` on POST, returning `{ "favorite": true }` after persistence. The app must verify the Shopify proxy signature, scope reads and writes to the authenticated customer, and prevent shared caching of account responses. The app also provides any customer account page for viewing saved products.
