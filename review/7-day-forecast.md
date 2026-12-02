# Review: previsão de 7 dias

## Achados

- Nenhum achado bloqueante.
- Risco conhecido (ambiente, não código): `pnpm test:e2e` não roda localmente porque o Chromium não encontra `libnspr4.so` e o mirror do Debian retorna 404. O mesmo E2E passou no workflow do Step 7 (run 46910014861) e no Step 8 (run 46910539898, commit `c24c1ee`).

## Matriz de rastreabilidade

| Âncora | Planejamento | Implementação e evidência | Status |
|---|---|---|---|
| Intenção: selecionar cidade e ver 7 dias | `intentions/7-day-forecast.md`, `specs/weather-app-spec.md` (F5) | `src/components/WeatherCard.tsx` (seção "Previsão de 7 dias para {city}") e `e2e/search.spec.ts` (teste CA5.1-CA5.3) | Atendido |
| CA5.1: exatamente 7 dias | `plans/weather-app-plan.md`, T9–T11 | `src/services/weather.ts` (`forecast_days=7`), `src/services/weather.test.ts`, `src/components/WeatherCard.test.tsx`, `e2e/search.spec.ts` (7 listitems) | Atendido |
| CA5.2: máxima e mínima por dia | `plans/weather-app-plan.md`, T9–T11 | `src/types/weather.ts` (`DailyForecast`), `src/services/weather.ts` (`temperature_2m_max/min`), `src/components/WeatherCard.tsx`, testes F5 | Atendido |
| CA5.3: condição WMO por dia | `plans/weather-app-plan.md`, T9–T11 | `src/components/WeatherCard.tsx` (`getWmoDescription`/`getWmoEmoji`), `e2e/search.spec.ts` (descrições por índice) | Atendido |
| F1–F4 preservadas | Baseline da spec e T1–T8 | `src/services/weather.test.ts`, `src/components/WeatherCard.test.tsx`, teste baseline em `e2e/search.spec.ts`; `pnpm test` 26/26 | Atendido |
| Loop de validação | Regra de replanejamento em `plans/weather-app-plan.md` | `feedback/7-day-forecast-loop.md`; `pnpm validate:sdd feedback` e `full` verdes | Atendido |

## Resumo

A mudança está pronta para PR. Lint, build e 26 testes Vitest passaram. `pnpm validate:sdd feedback` e `pnpm validate:sdd full` passaram. O E2E passou nos workflows do GitHub (Steps 7 e 8), mas não pôde ser reexecutado localmente por falta de biblioteca do sistema. O risco residual é apenas a reprodutibilidade local do Chromium.
