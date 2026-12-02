import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { WeatherData } from "../types/weather";
import { WeatherCard } from "./WeatherCard";

const weather: WeatherData = {
  location: {
    id: 1,
    name: "São Paulo",
    latitude: -23.55,
    longitude: -46.63,
    country: "Brasil",
    country_code: "BR",
    admin1: "São Paulo",
  },
  current: {
    temperature_2m: 24,
    apparent_temperature: 25,
    weather_code: 1,
    wind_speed_10m: 10,
    relative_humidity_2m: 62,
  },
  daily: {
    time: [
      "2025-01-01",
      "2025-01-02",
      "2025-01-03",
      "2025-01-04",
      "2025-01-05",
      "2025-01-06",
      "2025-01-07",
    ],
    temperature_2m_max: [28, 29, 27, 26, 30, 31, 25],
    temperature_2m_min: [19, 20, 18, 17, 21, 22, 16],
    weather_code: [0, 2, 61, 3, 45, 95, 1],
  },
};

describe("WeatherCard", () => {
  it("CA2.1-CA2.4: apresenta os dados observáveis do clima atual", () => {
    render(<WeatherCard data={weather} />);

    const card = screen.getByLabelText("Clima atual para São Paulo");
    expect(card).toHaveTextContent("24°C");
    expect(card).toHaveTextContent("Sensação: 25°C");
    expect(card).toHaveTextContent("Principalmente limpo");
    expect(card).toHaveTextContent("Vento: 10 km/h");
    expect(card).toHaveTextContent("Umidade: 62%");
  });

  it("CA5.1: apresenta exatamente sete dias de previsão", () => {
    render(<WeatherCard data={weather} />);

    const forecast = screen.getByRole("region", {
      name: "Previsão de 7 dias para São Paulo",
    });
    expect(within(forecast).getAllByRole("listitem")).toHaveLength(7);
  });

  it("CA5.2-CA5.3: associa máxima, mínima e condição WMO ao dia correto", () => {
    render(<WeatherCard data={weather} />);

    const days = within(
      screen.getByRole("region", { name: "Previsão de 7 dias para São Paulo" }),
    ).getAllByRole("listitem");

    expect(days[0]).toHaveTextContent("01/01");
    expect(days[0]).toHaveTextContent("28°C / 19°C");
    expect(
      within(days[0]).getByRole("img", { name: "Céu limpo" }),
    ).toBeInTheDocument();

    expect(days[2]).toHaveTextContent("27°C / 18°C");
    expect(
      within(days[2]).getByRole("img", { name: "Chuva fraca" }),
    ).toBeInTheDocument();

    expect(days[5]).toHaveTextContent("31°C / 22°C");
    expect(
      within(days[5]).getByRole("img", { name: "Tempestade" }),
    ).toBeInTheDocument();

    expect(days[6]).toHaveTextContent("25°C / 16°C");
    expect(
      within(days[6]).getByRole("img", { name: "Principalmente limpo" }),
    ).toBeInTheDocument();
  });
});
