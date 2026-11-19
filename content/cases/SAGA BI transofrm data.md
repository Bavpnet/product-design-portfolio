---
title: Проектирование модуля преобразования данных в SAGA BI
description: Корпоративная BI-платформа для подготовки данных и создания дашбордов. Основная аудитория: сотрудники, которые работают с отчётностью, но не обязательно имеют технический или аналитический бэкграунд.
summary: Создала интерфейс модуля преобразования данных: типовые преобразования выгрузок из 1С стали доступны внутри SAGA BI, а сохранённые шаги повторно применяются после обновления источника.
cover: /cases/checkout/cover.svg
date: 2026
role: Product designer
order: 1
---

# The problem

Users abandoned checkout between shipping and payment. Support tickets pointed to unclear progress and surprise fees.

## Research signals

1. Heatmaps showed rage taps on the fee summary.
2. Interviewees asked “am I almost done?” mid-flow.
3. Mobile completion lagged desktop by 18%.

### Constraints

- Keep existing payment providers
- Ship within one quarter
- No visual redesign of the brand system

#### Non-goals

Rebuilding the entire cart experience was out of scope.

## Direction

We collapsed five steps into three and moved fee disclosure earlier.

> “I just want to know the total before I type my card.”

> [!HINT]
> Put irreversible actions after confirmation, never beside editable fields.

### What changed

- Sticky order summary on desktop
- Progress label with remaining time estimate
- Inline validation instead of end-of-form errors

![Final checkout layout](/cases/checkout/cover.svg)

## Prototype walkthrough

Videos are muted by default. Use a `.mp4` or `.webm` path in the same image syntax:

![Muted product walkthrough](/cases/checkout/demo.mp4)

## Outcome

- Checkout completion +12%
- Fee-related support tickets −27%
