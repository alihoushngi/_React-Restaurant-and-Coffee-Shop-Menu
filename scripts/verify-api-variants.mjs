import assert from "node:assert/strict";
import { createServer } from "vite";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const server = await createServer({ server: { middlewareMode: true }, hmr: false });
try {
  const utils = await server.ssrLoadModule('/src/lib/menu/utils.ts');
  const { default: Section } = await server.ssrLoadModule('/src/components/features/CategoryMenuSection.tsx');
  const { default: Card } = await server.ssrLoadModule('/src/components/features/FoodCard.tsx');
  const category = { Id: 20, Title: 'قلیان', ParentId: null };
  const base = { Id: 138, Title: 'نودل', Summary: 'سبزیجات', CategoryId: 20, Enable: true, HasPic: false, ImageUrl: '', Price: 1350 };
  const options = { menuMode: 'dineIn', categoryTitle: category.Title };
  const item = { ...base, Variants: [
    { Id: 138, Title: 'گوشت', Price: 1350 },
    { Id: 139, Title: 'مرغ', Price: 1100 },
    { Id: 140, Title: 'میگو', Price: 1250 },
  ] };
  for (const menuMode of ['dineIn', 'delivery']) {
    const food = utils.mapMenuItemToFood(item, { ...options, menuMode });
    assert.equal(food.variants.length, 3);
    assert.equal(food.price, 1100);
    const expanded = utils.expandFoodVariants(food);
    assert.deepEqual(expanded.map(f => f.price), [1350, 1100, 1250]);
    assert.deepEqual(expanded.map(f => f.sourceItemId), [138, 139, 140]);
    assert.equal(expanded[1].orderKey, `${menuMode}:item:139`);
    assert.equal(expanded[1].shortDescription, 'سبزیجات');
    const selected = utils.resolveOrderSelections([{ foodId: '139', orderKey: expanded[1].orderKey, menuMode, quantity: 2 }], expanded, menuMode);
    assert.equal(selected[0].food.price, 1100);
    assert.equal(selected[0].quantity, 2);
    const tree = utils.buildMenuTree([category], [item, { ...base, Id: 139, IsHide: true }, { ...base, Id: 200, Enable: false }], menuMode);
    const orderable = utils.flattenOrderableFoods(tree);
    assert.ok(!orderable.some(f => f.sourceItemId === 139));
    assert.equal(orderable.find(f => f.sourceItemId === 200).enabled, false);
    assert.equal(utils.getVisibleMenuItems([{ ...base, IsHide: true }]).length, 0);
    assert.equal(utils.getVisibleMenuItems([{ ...base, IsHide: 'true' }]).length, 1);
  }
  assert.ok(utils.mapMenuItemToFood({ ...item, Enable: false }, options).variants.every(v => !v.enabled));
  const invalid = utils.mapMenuItemToFood({ ...base, Variants: [null, { Id: 1, Title: 'بد', Price: -1 }, { Id: 2, Title: '', Price: 10 }] }, options);
  assert.equal(invalid.enabled, false);
  assert.equal(utils.expandFoodVariants(invalid).length, 0);
  const food = utils.mapMenuItemToFood(base, options);
  const photo = { ...food, shortDescription: '', id: 2, orderKey: 'photo', name: 'دومی', image: 'https://example.com/hookah.jpg', hasRealImage: true };
  const handlers = { onAddToOrder() {}, onRemoveFromOrder() {}, onOpen() {} };
  const html = renderToStaticMarkup(React.createElement(Section, { category: { ...category, DisplayType: 'LargeImage' }, foods: [food, photo], subcategories: [], index: 0, sectionRef() {}, scrollMarginTop: 0, dietaryFilter: 'all', getQuantity: () => 0, ...handlers }));
  assert.equal((html.match(/<img /g) ?? []).length, 1);
  assert.ok(html.includes('https://example.com/hookah.jpg'));
  assert.match(html, /نودل<span[^>]*>سبزیجات<\/span>/);
  assert.ok(html.includes('دومی</button>'));
  assert.equal((html.match(/<article/g) ?? []).length, 2);
  assert.ok(!html.includes('قابل سفارش'));
  const card = (enabled) => renderToStaticMarkup(React.createElement(Card, { food: { ...photo, enabled }, quantity: 0, ...handlers }));
  assert.ok(!card(true).includes('قابل سفارش'));
  assert.ok(card(false).includes('ناموجود'));
  assert.ok(card(false).includes('disabled'));
  console.log('API variants, hidden items, order prices, disabled state, hookah shared image: passed');
} finally {
  await server.close();
}
