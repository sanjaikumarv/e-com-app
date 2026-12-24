"use client";

import { useState } from "react";
import { Badge, Button, Input } from "@/src/components/common";
import PopupModalWrapper from "@/src/components/common/popup-modal-wrapper";
import type { Product } from "@/src/types";
import {
  useAllAttributes,
  useCreateProductAttribute,
  useCreateProductImage,
  useCreateVariant,
  useCreateVariantPrice,
  useDeleteProductAttribute,
  useDeleteProductImage,
  useDeleteVariant,
  useProductAttributes,
  useProductImages,
  useProductStatuses,
  useProductVariants,
  useVariantPricesByProduct,
} from "./api";

interface ProductDetailsModalProps {
  product: Product | null;
  onClose: () => void;
}

type DetailTab = "variants" | "images" | "attributes" | "statuses";

export function ProductDetailsModal({
  product,
  onClose,
}: ProductDetailsModalProps) {
  const productId = product?.id ?? "";
  const [activeTab, setActiveTab] = useState<DetailTab>("variants");

  const { data: variants = [] } = useProductVariants(productId);
  const { data: prices = [] } = useVariantPricesByProduct(productId);
  const { data: images = [] } = useProductImages(productId);
  const { data: productAttrs = [] } = useProductAttributes(productId);
  const { data: allAttributes = [] } = useAllAttributes();
  const { data: statusHistory = [] } = useProductStatuses(productId);

  const createVariant = useCreateVariant(productId);
  const deleteVariant = useDeleteVariant(productId);
  const createVariantPrice = useCreateVariantPrice(productId);
  const createProductImage = useCreateProductImage(productId);
  const deleteProductImage = useDeleteProductImage(productId);
  const createProductAttr = useCreateProductAttribute(productId);
  const deleteProductAttr = useDeleteProductAttribute(productId);

  // Variant form
  const [vTitle, setVTitle] = useState("");
  const [vSku, setVSku] = useState("");
  const [vPrice, setVPrice] = useState("");

  // Image form
  const [imgUrl, setImgUrl] = useState("");
  const [imgAlt, setImgAlt] = useState("");

  // Attribute form
  const [attrId, setAttrId] = useState("");
  const [attrCustomVal, setAttrCustomVal] = useState("");

  if (!product) return null;

  const handleAddVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vTitle.trim() || !vSku.trim()) return;
    const created = await createVariant.mutateAsync({
      productId,
      title: vTitle.trim(),
      sku: vSku.trim(),
    });
    if (vPrice && created?.data?.id) {
      await createVariantPrice.mutateAsync({
        varientId: created.data.id,
        price: Number(vPrice),
        isLatest: true,
      });
    }
    setVTitle("");
    setVSku("");
    setVPrice("");
  };

  const handleAddImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imgUrl.trim()) return;
    await createProductImage.mutateAsync({
      productId,
      url: imgUrl.trim(),
      altText: imgAlt.trim() || undefined,
    });
    setImgUrl("");
    setImgAlt("");
  };

  const handleAddAttribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attrId) return;
    await createProductAttr.mutateAsync({
      productId,
      attributeId: attrId,
      customValue: attrCustomVal.trim() || undefined,
    });
    setAttrId("");
    setAttrCustomVal("");
  };

  return (
    <PopupModalWrapper open={Boolean(product)} onClose={onClose}>
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            {product.name}
          </h2>
          <p className="text-xs text-gray-500">SKU: {product.sku}</p>
        </div>

        <div className="flex gap-2 border-b border-gray-200 pb-2">
          {(["variants", "images", "attributes", "statuses"] as DetailTab[]).map(
            (tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize ${
                  activeTab === tab
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {tab}
              </button>
            ),
          )}
        </div>

        {activeTab === "variants" && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddVariant}
              className="grid grid-cols-1 gap-2 sm:grid-cols-4"
            >
              <Input
                placeholder="Title (e.g. Red / M)"
                value={vTitle}
                onChange={(e) => setVTitle(e.target.value)}
                required
              />
              <Input
                placeholder="Variant SKU"
                value={vSku}
                onChange={(e) => setVSku(e.target.value)}
                required
              />
              <Input
                placeholder="Price (optional)"
                type="number"
                step="0.01"
                value={vPrice}
                onChange={(e) => setVPrice(e.target.value)}
              />
              <Button type="submit" size="sm" disabled={createVariant.isPending}>
                Add Variant
              </Button>
            </form>

            <div className="max-h-60 space-y-2 overflow-y-auto">
              {variants.length === 0 ? (
                <p className="text-sm text-gray-500">No variants yet.</p>
              ) : (
                variants.map((v) => {
                  const latestPrice = prices.find(
                    (p) => (p.varientId === v.id || p.variantId === v.id) && p.isLatest,
                  );
                  return (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded-lg border border-gray-200 p-2.5 text-sm"
                    >
                      <div>
                        <span className="font-medium text-gray-900">
                          {v.title}
                        </span>
                        <span className="ml-2 text-xs text-gray-500">
                          ({v.sku})
                        </span>
                        {latestPrice && (
                          <span className="ml-2 text-xs font-semibold text-green-700">
                            {latestPrice.currency} {Number(latestPrice.price).toFixed(2)}
                          </span>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => deleteVariant.mutate(v.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === "images" && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddImage}
              className="grid grid-cols-1 gap-2 sm:grid-cols-3"
            >
              <Input
                placeholder="Image URL (https://...)"
                value={imgUrl}
                onChange={(e) => setImgUrl(e.target.value)}
                required
              />
              <Input
                placeholder="Alt text (optional)"
                value={imgAlt}
                onChange={(e) => setImgAlt(e.target.value)}
              />
              <Button
                type="submit"
                size="sm"
                disabled={createProductImage.isPending}
              >
                Add Image
              </Button>
            </form>

            <div className="max-h-60 space-y-2 overflow-y-auto">
              {images.length === 0 ? (
                <p className="text-sm text-gray-500">No images yet.</p>
              ) : (
                images.map((img) => (
                  <div
                    key={img.id}
                    className="flex items-center justify-between rounded-lg border border-gray-200 p-2.5 text-sm"
                  >
                    <div className="truncate pr-2">
                      <p className="truncate font-medium text-blue-600">
                        {img.url}
                      </p>
                      {img.altText && (
                        <p className="text-xs text-gray-500">{img.altText}</p>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => deleteProductImage.mutate(img.id)}
                    >
                      Delete
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "attributes" && (
          <div className="space-y-4">
            <form
              onSubmit={handleAddAttribute}
              className="grid grid-cols-1 gap-2 sm:grid-cols-3"
            >
              <select
                value={attrId}
                onChange={(e) => setAttrId(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                required
              >
                <option value="">Select attribute</option>
                {allAttributes.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
              <Input
                placeholder="Value"
                value={attrCustomVal}
                onChange={(e) => setAttrCustomVal(e.target.value)}
              />
              <Button
                type="submit"
                size="sm"
                disabled={createProductAttr.isPending}
              >
                Assign
              </Button>
            </form>

            <div className="max-h-60 space-y-2 overflow-y-auto">
              {productAttrs.length === 0 ? (
                <p className="text-sm text-gray-500">No attributes assigned.</p>
              ) : (
                productAttrs.map((pa) => (
                  <div
                    key={pa.id}
                    className="flex items-center justify-between rounded-lg border border-gray-200 p-2.5 text-sm"
                  >
                    <div>
                      <span className="font-medium text-gray-900">
                        {pa.attribute?.name ?? pa.attributeId}
                      </span>
                      <span className="ml-2 text-gray-600">
                        {pa.attributeValue?.displayValue ??
                          pa.attributeValue?.value ??
                          pa.customValue ??
                          "-"}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => deleteProductAttr.mutate(pa.id)}
                    >
                      Remove
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === "statuses" && (
          <div className="max-h-60 space-y-2 overflow-y-auto">
            {statusHistory.length === 0 ? (
              <p className="text-sm text-gray-500">No status history.</p>
            ) : (
              statusHistory.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-lg border border-gray-200 p-2.5 text-sm"
                >
                  <Badge variant="neutral">{s.status}</Badge>
                  <span className="text-xs text-gray-500">
                    {new Date(s.createdAt).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        <div className="flex justify-end pt-2">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </PopupModalWrapper>
  );
}
