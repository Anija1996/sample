const payButton = document.querySelector("#pay-button");
const statusMessage = document.querySelector("#status");
const price = document.querySelector("#price");

const setStatus = (message, state = "info") => {
  statusMessage.textContent = message;
  statusMessage.dataset.state = state;
};

const setBusy = (busy) => {
  payButton.disabled = busy;
  payButton.textContent = busy ? "Preparing checkout…" : "Pay securely";
};

const requestOrder = async () => {
  const response = await fetch("/api/create-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Could not create payment order");
  }

  return result;
};

const verifyPayment = async (payment) => {
  const response = await fetch("/api/verify-payment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payment),
  });
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Could not verify payment");
  }

  return result;
};

payButton.addEventListener("click", async () => {
  setBusy(true);
  setStatus("Creating a secure order…");

  try {
    if (typeof window.Razorpay !== "function") {
      throw new Error("Razorpay Checkout did not load. Check your connection.");
    }

    const order = await requestOrder();
    price.textContent = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: order.currency,
    }).format(order.amount / 100);

    const checkout = new window.Razorpay({
      key: order.key_id,
      amount: order.amount,
      currency: order.currency,
      name: "Razorpay Demo",
      description: "Demo item",
      order_id: order.order_id,
      handler: async (payment) => {
        setStatus("Payment received. Verifying signature…");
        try {
          await verifyPayment(payment);
          setStatus("Payment verified successfully.", "success");
        } catch (error) {
          setStatus(error.message, "error");
        } finally {
          setBusy(false);
        }
      },
      modal: {
        ondismiss: () => {
          setBusy(false);
          setStatus("Checkout closed. No payment was verified.");
        },
      },
      theme: { color: "#3157d5" },
    });

    checkout.on("payment.failed", (event) => {
      setBusy(false);
      setStatus(
        event.error?.description || "Payment failed. Please try again.",
        "error",
      );
    });

    checkout.open();
    setStatus("Complete the payment in the Razorpay window.");
  } catch (error) {
    setBusy(false);
    setStatus(error.message || "Something went wrong.", "error");
  }
});
