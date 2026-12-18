
"use client";

import { useState } from "react";

// Unit conversion factors
const units: Record<string, Record<string, number>> = {
  Length: {
    Inch: 0.0254,
    Centimeters: 0.01,
    Meters: 1,
    Kilometers: 1000,
    Feet: 0.3048,
    Millimeters: 0.001,
  },

  Weight: {
    Kilograms: 1,
    Grams: 0.001,
    Pounds: 0.45359237,
    Ounces: 0.028349523125,
  },

  Area: {
    "Square meters": 1,
    "Square feet": 0.09290304,
    Acres: 4046.8564224,
    Hectares: 10000,
  },

  Volume: {
    Liters: 1,
    Milliliters: 0.001,
    "Cubic meters": 1000,
    "US gallons": 3.785411784,
  },
};

export default function UnitConverter() {
  const [category, setCategory] = useState("Length");
  const [fromUnit, setFromUnit] = useState("Inch");
  const [toUnit, setToUnit] = useState("Centimeters");
  const [value, setValue] = useState("1");

  const currentUnits = units[category] ?? {};
  const availableUnits = Object.keys(currentUnits);

  const fromFactor = currentUnits[fromUnit] ?? 1;
  const toFactor = currentUnits[toUnit] ?? 1;

  // Calculate converted value
  const convertValue = (): string => {
    if (value.trim() === "") return "";

    const number = Number(value);

    if (!Number.isFinite(number)) return "";

    const result = number * (fromFactor / toFactor);

    if (!Number.isFinite(result)) return "";

    return Number(result.toPrecision(10)).toString();
  };

  // Change conversion category
  const handleCategoryChange = (newCategory: string) => {
    const selectedUnits = units[newCategory];

    if (!selectedUnits) return;

    const newUnits = Object.keys(selectedUnits);

    setCategory(newCategory);
    setFromUnit(newUnits[0] ?? "");
    setToUnit(newUnits[1] ?? newUnits[0] ?? "");
  };

  // Swap selected units
  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const conversionRate = fromFactor / toFactor;

  // Common input styles
  const selectStyle =
    "w-full min-w-0 cursor-pointer rounded-xl border border-gray-200 bg-white px-2 py-3 text-sm font-medium text-gray-800 outline-none transition focus:ring-2 focus:ring-gray-400";

  const inputStyle =
    "w-full min-w-0 rounded-xl border border-gray-200 bg-white px-2 py-4 text-center text-2xl font-bold text-black outline-none transition focus:ring-2 focus:ring-gray-400";

  return (
    <section
      id="unit-converter"
      className="w-full bg-[#f5f5f5] px-4 py-6"
    >
      <div className="mx-auto w-full">

        {/* Section Heading */}
        <div className="mb-5 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-gray-950">
            Convert Units
          </h2>

          <p className="mt-2 text-xs text-gray-500">
            Quick and accurate conversions
          </p>
        </div>

        {/* Converter Container */}
        <div className="w-full rounded-2xl bg-[#d9d9d9] p-4 shadow-sm">

          {/* Category Selector */}
          <div className="mb-5">
            <label
              htmlFor="conversion-category"
              className="mb-2 block text-xs font-semibold text-gray-600"
            >
              Conversion Type
            </label>

            <select
              id="conversion-category"
              value={category}
              onChange={(e) =>
                handleCategoryChange(e.target.value)
              }
              className={selectStyle}
            >
              {Object.keys(units).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Input and Output */}
          <div className="grid grid-cols-2 gap-3">

            {/* From Unit */}
            <div className="min-w-0 space-y-3">
              <label
                htmlFor="converter-value"
                className="block text-xs font-semibold text-gray-600"
              >
                From
              </label>

              <input
                id="converter-value"
                type="number"
                step="any"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="0"
                className={inputStyle}
              />

              <select
                aria-label="From unit"
                value={fromUnit}
                onChange={(e) =>
                  setFromUnit(e.target.value)
                }
                className={selectStyle}
              >
                {availableUnits.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>

            {/* To Unit */}
            <div className="min-w-0 space-y-3">
              <label
                htmlFor="converter-result"
                className="block text-xs font-semibold text-gray-600"
              >
                To
              </label>

              <input
                id="converter-result"
                type="text"
                value={convertValue()}
                readOnly
                placeholder="0"
                aria-live="polite"
                className={inputStyle}
              />

              <select
                aria-label="To unit"
                value={toUnit}
                onChange={(e) =>
                  setToUnit(e.target.value)
                }
                className={selectStyle}
              >
                {availableUnits.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Swap Button */}
          <div className="mt-5 flex justify-center">
            <button
              type="button"
              onClick={swapUnits}
              aria-label="Swap units"
              className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gray-900 px-5 py-3 text-xs font-medium text-white shadow-md transition hover:bg-gray-700 active:scale-95"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 7h18m-4-4 4 4-4 4" />
                <path d="M21 17H3m4-4-4 4 4 4" />
              </svg>

              Swap Units
            </button>
          </div>

          {/* Conversion Rate */}
          <div className="mt-5 rounded-xl bg-white/60 px-3 py-3 text-center">
            <p className="text-xs font-semibold text-gray-600">
              Conversion Rate
            </p>

            <p className="mt-1 break-words text-sm font-medium text-gray-800">
              1 {fromUnit} ={" "}
              {Number(conversionRate.toPrecision(8))}{" "}
              {toUnit}
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-4 text-center text-xs text-gray-500">
          WeddoLK Unit Converter
        </p>
      </div>
    </section>
  );
}
