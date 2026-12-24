"use client";

import { useState } from "react";
import { Button, Input } from "@/src/components/common";
import type { Attribute, AttributeValue } from "@/src/types";

export interface SelectedSpec {
  attributeValueId?: string;
  name: string;
  value: string;
}

interface SpecSelectorProps {
  attributes: Attribute[];
  onAddSpec: (spec: SelectedSpec) => Promise<void> | void;
  submitLabel?: string;
  isSubmitting?: boolean;
  namePlaceholder?: string;
  valuePlaceholder?: string;
}

export function SpecSelector({
  attributes,
  onAddSpec,
  submitLabel = "Add Spec",
  isSubmitting = false,
  namePlaceholder = "Spec Name (e.g. Color, RAM)",
  valuePlaceholder = "Spec Value (e.g. Red, 6GB)",
}: SpecSelectorProps) {
  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [selectedValueId, setSelectedValueId] = useState<string | undefined>(
    undefined,
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const matchedAttribute = attributes.find(
    (a) => a.name.toLowerCase() === name.trim().toLowerCase(),
  );
  const existingValues = matchedAttribute?.values ?? [];

  const handlePickExistingAttribute = (attr: Attribute) => {
    setName(attr.name);
    setValue("");
    setSelectedValueId(undefined);
    setErrorMsg(null);
  };

  const handlePickExistingValue = (val: AttributeValue) => {
    setValue(val.displayValue || val.value);
    setSelectedValueId(val.id);
    setErrorMsg(null);
  };

  const handleNameInput = (nextName: string) => {
    setName(nextName);
    setSelectedValueId(undefined);
    setErrorMsg(null);
  };

  const handleValueInput = (nextValue: string) => {
    setValue(nextValue);
    const exact = existingValues.find(
      (v) =>
        v.value.toLowerCase() === nextValue.trim().toLowerCase() ||
        (v.displayValue ?? "").toLowerCase() === nextValue.trim().toLowerCase(),
    );
    setSelectedValueId(exact?.id);
    setErrorMsg(null);
  };

  const handleAdd = async () => {
    const trimmedName = name.trim();
    const trimmedValue = value.trim();
    if (!trimmedName || !trimmedValue) {
      setErrorMsg("Both Spec Name and Spec Value are required.");
      return;
    }

    const exactVal =
      selectedValueId ??
      existingValues.find(
        (v) =>
          v.value.toLowerCase() === trimmedValue.toLowerCase() ||
          (v.displayValue ?? "").toLowerCase() === trimmedValue.toLowerCase(),
      )?.id;

    setErrorMsg(null);
    await onAddSpec({
      attributeValueId: exactVal,
      name: trimmedName,
      value: trimmedValue,
    });
    setName("");
    setValue("");
    setSelectedValueId(undefined);
  };

  return (
    <div className="space-y-3">
      {attributes.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-zinc-500">
            Existing Attributes (click to reuse or type a new one below):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {attributes.map((attr) => {
              const isSelected = matchedAttribute?.id === attr.id;
              return (
                <button
                  key={attr.id}
                  type="button"
                  onClick={() => handlePickExistingAttribute(attr)}
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                    isSelected
                      ? "border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                      : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                  }`}
                >
                  {attr.name}
                  {(attr.values?.length ?? 0) > 0 && (
                    <span className="ml-1 text-[10px] text-zinc-400">
                      ({attr.values?.length})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {matchedAttribute && existingValues.length > 0 && (
        <div className="space-y-1.5 rounded-lg border border-blue-100 bg-blue-50/50 p-2.5 dark:border-blue-950 dark:bg-blue-950/20">
          <p className="text-xs font-medium text-blue-700 dark:text-blue-300">
            Existing values for {matchedAttribute.name} (click to select or
            type a new value):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {existingValues.map((val) => {
              const isSelected = selectedValueId === val.id;
              return (
                <button
                  key={val.id}
                  type="button"
                  onClick={() => handlePickExistingValue(val)}
                  className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                    isSelected
                      ? "border-blue-600 bg-blue-600 font-semibold text-white"
                      : "border-blue-200 bg-white text-zinc-700 hover:bg-blue-50 dark:border-blue-800 dark:bg-zinc-900 dark:text-zinc-200"
                  }`}
                >
                  {val.displayValue || val.value}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-2 sm:grid-cols-3">
        <Input
          placeholder={namePlaceholder}
          value={name}
          onChange={(e) => handleNameInput(e.target.value)}
        />
        <Input
          placeholder={valuePlaceholder}
          value={value}
          onChange={(e) => handleValueInput(e.target.value)}
        />
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="h-10"
          onClick={() => void handleAdd()}
          disabled={isSubmitting}
        >
          {isSubmitting ? "Saving..." : submitLabel}
        </Button>
      </div>
      {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}
    </div>
  );
}
