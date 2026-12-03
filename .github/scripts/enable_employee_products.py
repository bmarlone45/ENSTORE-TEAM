"""Enable product creation for employees in the restored EN-STORE TEAM source.

The build job restores the app from the original archived ZIP. Each replacement
is strict, so future source changes fail clearly instead of silently omitting
the permissions adjustment.
"""
from pathlib import Path


def replace_once(path: str, old: str, new: str) -> None:
    p = Path(path)
    src = p.read_text(encoding='utf-8')
    count = src.count(old)
    if count != 1:
        raise RuntimeError(f'Expected one source match in {path}, got {count}: {old[:80]!r}')
    p.write_text(src.replace(old, new, 1), encoding='utf-8')


replace_once('src/App.tsx',
             '  const openAddProduct = () => {\n    if (!isManager) return;',
             '  const openAddProduct = () => {\n    if (!isManager && !isEmployeeMode) return;')
replace_once('src/App.tsx',
             '      {isManager && (\n        <ProductModal',
             '      {(isManager || isEmployeeMode) && (\n        <ProductModal')
replace_once('src/App.tsx',
             '          isEmployeeMode={false}\n          editingProduct={editingProduct}',
             '          isEmployeeMode={isEmployeeMode}\n          editingProduct={editingProduct}')

replace_once('src/components/InventoryView.tsx',
             '        {!isEmployeeMode && (\n          <button\n            type="button"\n            onClick={onAddProduct}',
             '        {(\n          <button\n            type="button"\n            onClick={onAddProduct}')
replace_once('src/components/InventoryView.tsx',
             '            وضع الموظف: يمكنك الاطلاع على المنتجات المتوفرة وأثمنة البيع فقط. التعديل، الحذف، وثمن الشراء مخصصة للمدير.',
             '            وضع الموظف: يمكن إضافة سلعة جديدة وتحديد ثمن الشراء والبيع عند الإنشاء. تعديل أثمنة السلع الموجودة أو حذفها خاص بالمدير.')
replace_once('src/components/InventoryView.tsx',
             '          {!isEmployeeMode && (\n            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">',
             '          {isEmployeeMode && (\n            <button\n              type="button"\n              onClick={onAddProduct}\n              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors cursor-pointer"\n            >\n              <Plus className="w-4 h-4" />\n              <span>إضافة أول منتج</span>\n            </button>\n          )}\n          {!isEmployeeMode && (\n            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">')

replace_once('src/components/ProductModal.tsx',
             '    setError(null);\n\n    const cleanName = name.trim().slice(0, BLUEPRINT_LIMITS.NAME_MAX);',
             "    setError(null);\n    if (isEmployeeMode && editingProduct) {\n      setError('تعديل سلعة موجودة مسموح به للمدير فقط.');\n      return;\n    }\n\n    const cleanName = name.trim().slice(0, BLUEPRINT_LIMITS.NAME_MAX);")

replace_once('src/components/LoginView.tsx',
             '                  <span>الموظف: البيع ومبيعاته فقط</span>',
             '                  <span>الموظف: البيع وإضافة السلع</span>')

print('Employee product creation enabled; editing existing products is manager-only in the app.')
