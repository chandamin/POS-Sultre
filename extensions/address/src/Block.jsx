import "@shopify/ui-extensions/preact";
import {render} from "preact";
import {useEffect, useState} from "preact/hooks";

const LEGACY_CART_ADDRESS_PROPERTY = "Customer address";
const LEGACY_LINE_ITEM_ADDRESS_PROPERTY = "Customer address";
const ADDRESS_SEPARATOR_PROPERTY = "────────────";
const ADDRESS_HEADING_PROPERTY = "Customer Address";
const LEGACY_ADDRESS_SEPARATOR_PROPERTIES = ["────────────", "------------"];
const CART_ADDRESS_PROPERTIES = [
  // ADDRESS_SEPARATOR_PROPERTY,
  ADDRESS_HEADING_PROPERTY,
  "Address line 1",
  "Address line 2",
  "City",
  "State",
  "ZIP",
  "Country",
];

const CUSTOMER_QUERY = `#graphql
  query CustomerAddress($id: ID!) {
    customer(id: $id) {
      defaultAddress {
        firstName
        address1
        address2
        city
        provinceCode
        zip
        country
      }
    }
  }
`;

export default async () => {
  render(<Extension />, document.body);
};

export function Extension() {
  const [subheading, setSubheading] = useState("Add a customer first");
  const [heading, setHeading] = useState("Customer address");
  const [hasCustomer, setHasCustomer] = useState(
    Boolean(shopify.cart.current.value.customer),
  );

  useEffect(() => {
    let requestId = 0;
    let lastSyncedAddress = "";

    async function loadAddress(customerId) {
      const currentRequestId = ++requestId;

      if (!customerId) {
        setHasCustomer(false);
        setHeading("Customer address");
        setSubheading("Add a customer first");
        lastSyncedAddress = "";
        await removeCartAddress();
        await removeLineItemAddresses(shopify.cart.current.value.lineItems);
        return;
      }

      setHasCustomer(true);
      setSubheading("Loading address...");

      try {
        const response = await fetch("shopify:admin/api/2026-04/graphql.json", {
          method: "POST",
          body: JSON.stringify({
            query: CUSTOMER_QUERY,
            variables: {id: `gid://shopify/Customer/${customerId}`},
          }),
        });
        const json = await response.json();

        if (currentRequestId !== requestId) return;

        if (!response.ok) {
          setSubheading(`Address unavailable (${response.status})`);
          console.error("Customer address HTTP error:", response.status, json);
          return;
        }

        if (json.errors?.length) {
          const message = json.errors[0]?.message || "";
          setSubheading(
            message.toLowerCase().includes("not approved")
              ? "Customer access not approved"
              : "Address unavailable",
          );
          console.error("Customer address GraphQL errors:", json.errors);
          return;
        }

        const address = json.data?.customer?.defaultAddress;

        if (!address) {
          setHeading("Customer address");
          setSubheading("No default address");
          lastSyncedAddress = "";
          await removeCartAddress();
          await removeLineItemAddresses(shopify.cart.current.value.lineItems);
          return;
        }

        const formattedAddress = formatAddress(address);
        const addressProperties = toAddressProperties(address);
        const addressSignature = JSON.stringify(addressProperties);
        setHeading(formatName(address) || "Customer address");
        setSubheading(truncate(formattedAddress, 48));

        if (addressSignature !== lastSyncedAddress) {
          await removeCartAddress();
          await shopify.cart.addCartProperties(addressProperties);
          await removeLineItemAddresses(shopify.cart.current.value.lineItems);
          lastSyncedAddress = addressSignature;
        }
      } catch (error) {
        if (currentRequestId !== requestId) return;
        setSubheading("Address unavailable");
        console.error("Customer address error:", error);
      }
    }

    loadAddress(shopify.cart.current.value.customer?.id);

    return shopify.cart.current.subscribe((cart) => {
      loadAddress(cart.customer?.id);
    });
  }, []);

  return (
    <s-tile
      heading={heading}
      subheading={subheading}
      tone={hasCustomer ? "accent" : "neutral"}
      disabled={!hasCustomer}
    />
  );
}

async function removeCartAddress() {
  try {
    await shopify.cart.removeCartProperties([
      LEGACY_CART_ADDRESS_PROPERTY,
      ...LEGACY_ADDRESS_SEPARATOR_PROPERTIES,
      ...CART_ADDRESS_PROPERTIES,
    ]);
  } catch (error) {
    console.error("Unable to remove customer address cart property:", error);
  }
}

async function removeLineItemAddresses(lineItems) {
  await Promise.all(
    lineItems.map((lineItem) =>
      shopify.cart.removeLineItemProperties(lineItem.uuid, [
        LEGACY_LINE_ITEM_ADDRESS_PROPERTY,
      ]),
    ),
  );
}

function formatAddress(address) {
  return [
    address.address1,
    address.address2,
    [address.city, address.provinceCode, address.zip].filter(Boolean).join(" "),
    address.country,
  ]
    .filter(Boolean)
    .join(", ");
}

function formatName(address) {
  return [address.firstName].filter(Boolean).join(", ");
}

function toAddressProperties(address) {
  return {
    // [ADDRESS_SEPARATOR_PROPERTY]: " ",
    [ADDRESS_HEADING_PROPERTY]: "",
    ...Object.fromEntries([
      ["Address line 1", address.address1],
      ["Address line 2", address.address2],
      ["City", address.city],
      ["State", address.provinceCode],
      ["ZIP", address.zip],
      ["Country", address.country],
    ].filter(([, value]) => Boolean(value))),
  };
}

function truncate(value, maxLength) {
  return value.length > maxLength ? `${value.slice(0, maxLength - 1)}...` : value;
}
