# Loor theme settings in Liquid

Paste each example into the relevant theme section, or save it as a snippet and render it from that section. For the header example, pass `dark_header: true` when rendering the snippet on a dark background. For the product example, pass `product: product` when rendering it as a snippet.

## 1. Header logo

```liquid
{% liquid
  assign header_logo = settings.brand_wordmark
  if dark_header and settings.brand_inverted_logo != blank
    assign header_logo = settings.brand_inverted_logo
  endif
  assign logo_width = settings.brand_logo_width | default: 160
  assign image_width = logo_width | times: 2
%}
<a href="{{ routes.root_url | escape }}">
  {% if header_logo != blank %}
    {{ header_logo | image_url: width: image_width | image_tag: width: logo_width, alt: shop.name }}
  {% else %}
    {{ shop.name | escape }}
  {% endif %}
</a>
```

## 2. Announcement messages

Enter `[amount]` in any message to insert the shared threshold. The example replaces `₹[amount]` with Shopify's formatted money value and `[amount]` with the amount alone. Threshold messages are omitted for other cart currencies or a zero threshold. The data attribute exposes the interval to your announcement JavaScript, which should start rotation only when there are at least two rendered messages.

```liquid
{% if settings.announcement_enabled %}
  {% liquid
    assign minimum = settings.free_shipping_minimum_inr | default: 999
    assign minimum_subunits = minimum | times: 100
    assign minimum_money = minimum_subunits | money | strip_html
    assign minimum_amount = minimum_subunits | money_without_currency | strip_html
    assign rotation_ms = settings.announcement_rotation_seconds | default: 6 | times: 1000
  %}
  {% capture announcements %}
    {% for slot in (1..3) %}
      {% liquid
        assign text_id = 'announcement_text_' | append: slot
        assign link_id = 'announcement_link_' | append: slot
        assign message = settings[text_id] | strip
        assign message_url = settings[link_id]
        if message == blank
          continue
        endif
        if message contains '[amount]'
          if cart.currency.iso_code != 'INR' or minimum <= 0
            continue
          endif
          assign message = message | replace: '₹[amount]', minimum_money | replace: '[amount]', minimum_amount
        endif
      %}
      <li>
        {% if message_url != blank %}
          <a href="{{ message_url | escape }}">{{ message | escape }}</a>
        {% else %}
          {{ message | escape }}
        {% endif %}
      </li>
    {% endfor %}
  {% endcapture %}
  {% assign announcements = announcements | strip %}
  {% if announcements != blank %}
    <ul data-announcement-interval="{{ rotation_ms }}">{{ announcements }}</ul>
  {% endif %}
{% endif %}
```

## 3. Cart-drawer free-shipping progress

Match the threshold and subtotal to your Shopify shipping rule before using this example. It uses the merchandise subtotal after line-item discounts. If your rule uses the subtotal after cart-level discounts too, use `cart.total_price`. Include the snippet in the drawer markup that gets refreshed when the cart changes.

```liquid
{% assign minimum = settings.free_shipping_minimum_inr | default: 999 %}
{% if cart.currency.iso_code == 'INR' and minimum > 0 %}
  {% liquid
    assign goal = minimum | times: 100
    assign subtotal = cart.items_subtotal_price | at_least: 0
    assign progress = subtotal | at_most: goal
    assign remaining = goal | minus: progress
    if remaining == 0
      assign message = settings.free_shipping_unlocked_copy | strip | default: "You've unlocked FREE Express Shipping!"
    else
      assign message = settings.free_shipping_progress_copy | strip
      unless message contains '[amount]'
        assign message = 'Add ₹[amount] more for FREE Express Shipping'
      endunless
      assign remaining_money = remaining | money | strip_html
      assign remaining_amount = remaining | money_without_currency | strip_html
      assign message = message | replace: '₹[amount]', remaining_money | replace: '[amount]', remaining_amount
    endif
  %}
  <p>{{ message | escape }}</p>
  <progress value="{{ progress }}" max="{{ goal }}" aria-label="Progress toward free shipping"></progress>
{% endif %}
```

## 4. Cart-drawer recommendations

`shop.metafields.custom.cart_upsell_collection` is an optional `collection_reference`. The example uses the Theme settings collection if the preferred collection has no eligible products. It skips unavailable products and products already in the cart.

```liquid
{% liquid
  assign preferred_collection = shop.metafields.custom.cart_upsell_collection.value
  assign fallback_collection = settings.cart_upsell_collection
  assign cart_product_ids = cart.items | map: 'product_id'
  assign max_items = settings.cart_upsell_max_items | default: 3
  assign heading = settings.cart_upsell_heading | strip | default: 'You might also like'
  assign rendered = 0
%}
{% capture recommendation_items %}
  {% for source in (1..2) %}
    {% if source == 1 %}
      {% assign source_collection = preferred_collection %}
    {% else %}
      {% assign source_collection = fallback_collection %}
      {% if source_collection.handle == preferred_collection.handle %}
        {% continue %}
      {% endif %}
    {% endif %}
    {% for suggestion in source_collection.products %}
      {% if suggestion.available == false or cart_product_ids contains suggestion.id %}
        {% continue %}
      {% endif %}
      <li><a href="{{ suggestion.url | escape }}">{{ suggestion.title | escape }}</a> · {{ suggestion.price | money }}</li>
      {% assign rendered = rendered | plus: 1 %}
      {% if rendered >= max_items %}
        {% break %}
      {% endif %}
    {% endfor %}
    {% if rendered > 0 %}
      {% break %}
    {% endif %}
  {% endfor %}
{% endcapture %}
{% if rendered > 0 %}
  <h3>{{ heading | escape }}</h3>
  <ul>{{ recommendation_items }}</ul>
{% endif %}
```

## 5. Eyewear details and fit guide

Optional product metafields under `custom` are `frame_warranty` and `lens_protection` (single-line text), and `box_contents` (multi-line text). The Coastal product section already renders the `custom.fit_guide` metaobject inline. Place this example alongside that section logic so the fallback page link appears only if the product has no guide.

```liquid
{% liquid
  assign warranty = product.metafields.custom.frame_warranty.value | default: settings.fallback_frame_warranty | strip
  assign lens_protection = product.metafields.custom.lens_protection.value | default: settings.fallback_lens_protection | strip
  assign box_contents = product.metafields.custom.box_contents.value | default: settings.fallback_box_contents | strip
  assign product_fit_guide = product.metafields.custom.fit_guide.value
  assign fallback_fit_page = settings.fallback_fit_guide
%}
{% if warranty != blank %}
  <p>{{ warranty | escape }}</p>
{% endif %}
{% if lens_protection != blank %}
  <p>{{ lens_protection | escape }}</p>
{% endif %}
{% if box_contents != blank %}
  <p>{{ box_contents | escape | newline_to_br }}</p>
{% endif %}
{% if product_fit_guide == blank and fallback_fit_page.url != blank %}
  <a href="{{ fallback_fit_page.url | escape }}">{{ fallback_fit_page.title | escape }}</a>
{% endif %}
```

## 6. WhatsApp support

Use an HTTPS `wa.me` or `api.whatsapp.com` link to supply your own chat destination and optional message. Otherwise, the snippet builds a link from the international-format number and encodes the configured message.

```liquid
{% if settings.whatsapp_chat_enabled %}
  {% liquid
    assign supplied_url = settings.whatsapp_support_url | strip
    assign short_prefix = supplied_url | slice: 0, 14
    assign api_prefix = supplied_url | slice: 0, 25
    assign chat_url = ''
    if short_prefix == 'https://wa.me/' or api_prefix == 'https://api.whatsapp.com/'
      assign chat_url = supplied_url
    else
      assign phone = settings.whatsapp_support_number | strip | remove: '+' | remove: ' ' | remove: '-' | remove: '(' | remove: ')'
      assign non_digits = phone | remove: '0' | remove: '1' | remove: '2' | remove: '3' | remove: '4' | remove: '5' | remove: '6' | remove: '7' | remove: '8' | remove: '9'
      assign first_digit = phone | slice: 0
      if non_digits == blank and phone.size >= 8 and phone.size <= 15 and first_digit != '0'
        assign chat_url = 'https://wa.me/' | append: phone
        assign message = settings.whatsapp_prefilled_message | strip
        if message != blank
          assign encoded_message = message | url_encode
          assign chat_url = chat_url | append: '?text=' | append: encoded_message
        endif
      endif
    endif
  %}
  {% if chat_url != blank %}
    <a class="floating-whatsapp" href="{{ chat_url | escape }}">Chat on WhatsApp</a>
  {% endif %}
{% endif %}
```
