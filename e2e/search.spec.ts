import { type Page, expect, test } from "@playwright/test";

const location = {
  id: 1,
  name: "São Paulo",
  latitude: -23.55,
  longitude: -46.63,
  country: "Brasil",
  country_code: "BR",
  admin1: "São Paulo",
};

const forecast = {
  current: {
    temperature_2m: 24,
    apparent_temperature: 25,
    weather_code: 1,
    wind_speed_10m: 10,
    relative_humidity_2m: 62,
  },
  daily: {
    time: [
      "2026-01-01",
      "2026-01-02",
      "2026-01-03",
      "2026-01-04",
      "2026-01-05",
      "2026-01-06",
      "2026-01-07",
    ],
    temperature_2m_max: [28, 27, 25, 26, 29, 30, 31],
    temperature_2m_min: [18, 17, 16, 15, 19, 20, 21],
    weather_code: [0, 2, 61, 3, 45, 95, 1],
  },
};

test.beforeEach(async ({ page }) => {
  await page.route("**/v1/search?**", (route) =>
    route.fulfill({ json: { results: [location] } }),
  );
  await page.route("**/v1/forecast?**", (route) =>
    route.fulfill({ json: forecast }),
  );
  await page.goto("/");
});

async function searchAndSelectCity(page: Page) {
  await page
    .getByRole("searchbox", { name: "Nome da cidade" })
    .fill("São Paulo");
  await page.getByRole("button", { name: "Buscar" }).click();
  await page
    .getByRole("button", { name: "Selecionar São Paulo, Brasil" })
    .click();
}

test("baseline: busca uma cidade e apresenta o clima atual", async ({
  page,
}) => {
  await searchAndSelectCity(page);

  const card = page.getByLabel("Clima atual para São Paulo");
  await expect(card).toBeVisible();
  await expect(card).toContainText("24°C");
  await expect(card).toContainText("Principalmente limpo");
  await expect(card).toContainText("Vento: 10 km/h");
  await expect(card).toContainText("Umidade: 62%");
});

test("CA5.1-CA5.3: apresenta a previsão de 7 dias após selecionar a cidade", async ({
  page,
}) => {
  await searchAndSelectCity(page);

  const region = page.getByRole("region", {
    name: "Previsão de 7 dias para São Paulo",
  });
  await expect(region).toBeVisible();

  const days = region.getByRole("listitem");
  await expect(days).toHaveCount(7);

  const expected = [
    { date: "01/01", condition: "Céu limpo", temps: "28°C / 18°C" },
    { date: "02/01", condition: "Parcialmente nublado", temps: "27°C / 17°C" },
    { date: "03/01", condition: "Chuva fraca", temps: "25°C / 16°C" },
    { date: "04/01", condition: "Encoberto", temps: "26°C / 15°C" },
    { date: "05/01", condition: "Névoa", temps: "29°C / 19°C" },
    { date: "06/01", condition: "Tempestade", temps: "30°C / 20°C" },
    { date: "07/01", condition: "Principalmente limpo", temps: "31°C / 21°C" },
  ];

  for (const [index, day] of expected.entries()) {
    const item = days.nth(index);
    await expect(item).toContainText(day.date);
    await expect(item.getByRole("img", { name: day.condition })).toBeVisible();
    await expect(item).toContainText(day.temps);
  }
});

test("CA1.4: apresenta erro quando a busca de cidades falha", async ({
  page,
}) => {
  await page.unroute("**/v1/search?**");
  await page.route("**/v1/search?**", (route) =>
    route.fulfill({ status: 500 }),
  );

  await page
    .getByRole("searchbox", { name: "Nome da cidade" })
    .fill("São Paulo");
  await page.getByRole("button", { name: "Buscar" }).click();

  await expect(page.getByRole("alert")).toHaveText(
    "Erro ao buscar localização: 500",
  );
});

test("CA2.5: apresenta loading enquanto consulta o clima", async ({ page }) => {
  await page.unroute("**/v1/forecast?**");
  let releaseForecast: () => void = () => {};
  const forecastRelease = new Promise<void>((resolve) => {
    releaseForecast = resolve;
  });
  await page.route("**/v1/forecast?**", async (route) => {
    await forecastRelease;
    await route.fulfill({ json: forecast });
  });

  const selection = searchAndSelectCity(page);
  await expect(page.getByText("Carregando clima...")).toBeVisible();
  releaseForecast();
  await selection;
  await expect(page.getByLabel("Clima atual para São Paulo")).toBeVisible();
});

test("CA2.6: apresenta erro quando a consulta do clima falha", async ({
  page,
}) => {
  await page.unroute("**/v1/forecast?**");
  await page.route("**/v1/forecast?**", (route) =>
    route.fulfill({ status: 503 }),
  );

  await searchAndSelectCity(page);

  await expect(page.getByRole("alert")).toHaveText("Erro ao buscar clima: 503");
});
