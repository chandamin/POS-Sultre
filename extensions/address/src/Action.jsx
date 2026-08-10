import "@shopify/ui-extensions/preact";
import {render} from "preact";
import {useEffect, useState} from "preact/hooks";

const CUSTOMER_QUERY = `#graphql
  query CustomerAddress($id: ID!) {
    customer(id: $id) {
      displayName
      defaultAddress {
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
  const [customerName, setCustomerName] = useState("Customer");
  const [addressText, setAddressText] = useState("Loading address...");

  useEffect(() => {
    let isMounted = true;

    async function loadAddress() {
      try {
        const customer = shopify.cart.current.value.customer;

        if (!customer?.id) {
          setAddressText("No customer is attached to this cart.");
          return;
        }

        const response = await fetch("shopify:admin/api/2026-04/graphql.json", {
          method: "POST",
          body: JSON.stringify({
            query: CUSTOMER_QUERY,
            variables: {id: `gid://shopify/Customer/${customer.id}`},
          }),
        });
        const json = await response.json();

        if (!isMounted) return;

        if (!response.ok) {
          setAddressText(`Admin API request failed: ${response.status}`);
          console.error("Customer address HTTP error:", response.status, json);
          return;
        }

        if (json.errors?.length) {
          setAddressText(json.errors[0]?.message || "Could not load customer address.");
          console.error("Customer address GraphQL errors:", json.errors);
          return;
        }

        const queriedCustomer = json.data?.customer;
        const address = queriedCustomer?.defaultAddress;

        setCustomerName(queriedCustomer?.displayName || "Customer");

        if (!address) {
          setAddressText("No default address on file.");
          return;
        }

        setAddressText(formatAddress(address));
      } catch (error) {
        if (!isMounted) return;
        setAddressText(
          error instanceof Error
            ? `Error loading customer address: ${error.message}`
            : "Error loading customer address.",
        );
        console.error("Customer address error:", error);
      }
    }

    loadAddress();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <s-page heading="Customer Address">
      <s-scroll-box>
        <s-box padding="small">
          <s-text type="strong">{customerName}</s-text>
        </s-box>
        <s-box padding="small">
          <s-text>{addressText}</s-text>
        </s-box>
      </s-scroll-box>
      <s-box padding="small">
        <s-button onClick={() => window.close()}>Close</s-button>
      </s-box>
    </s-page>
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
