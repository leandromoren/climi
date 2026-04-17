import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat") || "-34.6037";
  const lon = searchParams.get("lon") || "-58.3816";

  const API_KEY = process.env.VISUAL_CROSSING_KEY;
  // La URL pide el pronóstico de los próximos 7 días
  const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${lat},${lon}?unitGroup=metric&key=${API_KEY}&contentType=json&elements=datetime,temp,precip,precipprob,conditions`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Error al obtener clima" },
      { status: 500 },
    );
  }
}
