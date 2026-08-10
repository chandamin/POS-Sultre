const workflowSteps = [
  {
    number: '1',
    title: 'Add a customer',
    description:
      'Attach a customer to the cart in Shopify POS before completing the sale.',
  },
  {
    number: '2',
    title: 'Confirm the address',
    description:
      'The POS Address tile loads the customer’s default address automatically.',
  },
  {
    number: '3',
    title: 'Complete the sale',
    description:
      'The address is saved with the cart so it stays connected to the order.',
  },
];

const addressFields = [
  'Address line 1',
  'Address line 2',
  'City',
  'State',
  'ZIP / postal code',
  'Country',
];

export default function HomePage() {
  return (
    <s-page heading="POS Address" inlineSize="large">
      <s-button
        slot="primary-action"
        variant="primary"
        href="/settings"
      >
        View settings
      </s-button>

      <s-section accessibilityLabel="POS Address overview">
        <s-grid
          gridTemplateColumns="repeat(auto-fit, minmax(240px, 1fr))"
          gap="large"
          alignItems="center"
        >
          <s-stack gap="base">
            <s-stack direction="inline" gap="small" alignItems="center">
              <s-badge tone="success">Ready for Shopify POS</s-badge>
            </s-stack>
            <s-heading>Customer addresses, right where staff need them</s-heading>
            <s-paragraph>
              POS Address brings a customer’s default address into the cart
              automatically. Staff can confirm delivery details without leaving
              the sale or copying information by hand.
            </s-paragraph>
          </s-stack>

          <s-box
            padding="large"
            background="subdued"
            borderRadius="large"
            borderWidth="base"
            borderColor="base"
          >
            <s-stack gap="base">
              <s-stack direction="inline" gap="small" alignItems="center">
                <s-icon type="home" />
                <s-heading>Address preview</s-heading>
              </s-stack>
              <s-box
                padding="base"
                background="base"
                borderRadius="base"
                borderWidth="base"
                borderColor="base"
              >
                <s-stack gap="small">
                  <s-text type="strong">Jordan Lee</s-text>
                  <s-text>128 Market Street, Suite 4</s-text>
                  <s-text>Austin, TX 78701</s-text>
                  <s-text>United States</s-text>
                </s-stack>
              </s-box>
              <s-stack direction="inline" gap="small" alignItems="center">
                <s-icon type="check-circle" tone="success" size="small" />
                <s-text>Synced from the customer’s default address</s-text>
              </s-stack>
            </s-stack>
          </s-box>
        </s-grid>
      </s-section>

      <s-section id="how-it-works" heading="A smoother checkout in three steps">
        <s-grid
          gridTemplateColumns="repeat(auto-fit, minmax(210px, 1fr))"
          gap="base"
        >
          {workflowSteps.map((step) => (
            <s-box
              key={step.number}
              padding="base"
              borderRadius="base"
              borderWidth="base"
              borderColor="base"
              minBlockSize="150px"
            >
              <s-stack gap="base">
                <s-badge tone="info">Step {step.number}</s-badge>
                <s-heading>{step.title}</s-heading>
                <s-paragraph>{step.description}</s-paragraph>
              </s-stack>
            </s-box>
          ))}
        </s-grid>
      </s-section>

      <s-section id="staff-checklist" heading="Quick staff checklist">
        <s-grid
          gridTemplateColumns="repeat(auto-fit, minmax(260px, 1fr))"
          gap="large"
        >
          <s-stack gap="base">
            <s-stack direction="inline" gap="small" alignItems="center">
              <s-icon type="customer" />
              <s-heading>Before the sale</s-heading>
            </s-stack>
            <s-paragraph>
              Make sure the customer is attached to the cart and has a default
              address saved in Shopify.
            </s-paragraph>
            <s-stack gap="small">
              <s-text>• Open the customer profile</s-text>
              <s-text>• Check the default address</s-text>
              <s-text>• Add the customer to the POS cart</s-text>
            </s-stack>
          </s-stack>

          <s-stack gap="base">
            <s-stack direction="inline" gap="small" alignItems="center">
              <s-icon type="order" />
              <s-heading>At checkout</s-heading>
            </s-stack>
            <s-paragraph>
              Read the address shown on the POS Address tile back to the
              customer, then continue with payment.
            </s-paragraph>
            <s-stack gap="small">
              <s-text>• Confirm street and unit details</s-text>
              <s-text>• Confirm city, state, and postal code</s-text>
              <s-text>• Update the customer profile if anything changed</s-text>
            </s-stack>
          </s-stack>
        </s-grid>
      </s-section>

      <s-section slot="aside" heading="Sync status">
        <s-stack gap="base">
          <s-stack direction="inline" gap="small" alignItems="center">
            <s-icon type="check-circle" tone="success" />
            <s-text type="strong">POS extension active</s-text>
          </s-stack>
          <s-paragraph>
            The tile responds whenever a customer is added to or removed from
            the current cart.
          </s-paragraph>
          <s-button href="/settings">Review settings</s-button>
        </s-stack>
      </s-section>

      <s-section slot="aside" heading="Address fields">
        <s-stack gap="small">
          {addressFields.map((field) => (
            <s-stack
              key={field}
              direction="inline"
              gap="small"
              alignItems="center"
            >
              <s-icon type="check-circle" tone="success" size="small" />
              <s-text>{field}</s-text>
            </s-stack>
          ))}
        </s-stack>
      </s-section>

      <s-banner heading="Helpful tip" tone="info">
        If the tile says “No default address,” open the customer profile, add
        or select a default address, and then return to the cart.
      </s-banner>
    </s-page>
  );
}
