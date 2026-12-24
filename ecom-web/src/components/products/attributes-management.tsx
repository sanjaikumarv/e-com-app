"use client";

import { useState } from "react";
import { Alert, Badge, Button, Card, Input } from "@/src/components/common";
import { PlusIcon } from "@/src/components/common/icons";
import { ATTRIBUTE_TYPE, type AttributeType } from "@/src/types";
import {
  useAddAttributeValue,
  useAllAttributes,
  useCreateAttribute,
  useDeleteAttribute,
} from "./api";

export function AttributesManagement() {
  const { data: attributes = [], isLoading, isError, error } = useAllAttributes();
  const createAttribute = useCreateAttribute();
  const deleteAttribute = useDeleteAttribute();
  const addAttributeValue = useAddAttributeValue();

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [type, setType] = useState<AttributeType>(ATTRIBUTE_TYPE.TEXT);
  const [valueInputs, setValueInputs] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim() || !code.trim()) {
      setFormError("Attribute name and code are required.");
      return;
    }
    try {
      await createAttribute.mutateAsync({
        name: name.trim(),
        code: code.trim(),
        type,
      });
      setName("");
      setCode("");
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create attribute.",
      );
    }
  };

  const handleAddValue = async (attributeId: string) => {
    const val = (valueInputs[attributeId] ?? "").trim();
    if (!val) return;
    await addAttributeValue.mutateAsync({
      id: attributeId,
      payload: { value: val },
    });
    setValueInputs((prev) => ({ ...prev, [attributeId]: "" }));
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this attribute?")) return;
    await deleteAttribute.mutateAsync(id);
  };

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <h3 className="mb-3 text-base font-semibold text-gray-900">
          Add Attribute
        </h3>
        {formError && <Alert variant="error">{formError}</Alert>}
        <form
          onSubmit={handleCreate}
          className="mt-2 grid grid-cols-1 gap-3 md:grid-cols-4"
        >
          <Input
            placeholder="Name (e.g. Color)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            placeholder="Code (e.g. color)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as AttributeType)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          >
            {Object.values(ATTRIBUTE_TYPE).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <Button
            type="submit"
            disabled={createAttribute.isPending}
            className="inline-flex items-center justify-center gap-2"
          >
            <PlusIcon width={16} height={16} />
            {createAttribute.isPending ? "Adding..." : "Add Attribute"}
          </Button>
        </form>
      </Card>

      {isError && (
        <Alert variant="error">
          {error instanceof Error ? error.message : "Failed to load attributes."}
        </Alert>
      )}

      {isLoading ? (
        <Card className="p-6 text-center text-sm text-gray-500">
          Loading attributes...
        </Card>
      ) : attributes.length === 0 ? (
        <Card className="p-6 text-center text-sm text-gray-500">
          No attributes found.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {attributes.map((attr) => (
            <Card key={attr.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-semibold text-gray-900">{attr.name}</h4>
                  <p className="text-xs text-gray-500">Code: {attr.code}</p>
                </div>
                <Badge variant="neutral">{attr.type}</Badge>
              </div>

              {attr.values && attr.values.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {attr.values.map((v) => (
                    <Badge key={v.id} variant="neutral">
                      {v.displayValue || v.value}
                    </Badge>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <Input
                  placeholder="Add value..."
                  value={valueInputs[attr.id] ?? ""}
                  onChange={(e) =>
                    setValueInputs((prev) => ({
                      ...prev,
                      [attr.id]: e.target.value,
                    }))
                  }
                />
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleAddValue(attr.id)}
                  disabled={addAttributeValue.isPending}
                >
                  Add
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(attr.id)}
                  disabled={deleteAttribute.isPending}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
