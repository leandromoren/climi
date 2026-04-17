"use client";

export default function UpgradeButton() {
  const handleCheckout = async () => {
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (response.status === 401) {
        window.location.href = "/sign-in?redirect_url=/map";
        return;
      }
      if (!response.ok) {
        throw new Error(`Error en la solicitud: ${response.statusText}`);
      }
      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("No se recibió la URL de pago");
      }
    } catch (err) {
      console.error("Error al iniciar el pago:", err);
      alert("No se pudo iniciar el pago. Revisa la terminal del servidor.");
    }
  };

  return (
    <button
      onClick={handleCheckout}
      className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-xl font-bold transition shadow-lg"
    >
      Actualizar a FloodWatch Pro 🚀
    </button>
  );
}
