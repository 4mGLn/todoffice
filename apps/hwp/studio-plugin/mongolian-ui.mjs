// TodOffice labels for the embedded studio's main menus and toolbar.
// Keep the studio's command IDs and apply these through its ordinary catalog lookup.
const labels = {
  'menu.file': ['ᠹᠠᠶᠢᠯ', 'Файл'],
  'menu.edit': ['ᠵᠠᠰᠠᠪᠤᠷᠢ', 'Засвар'],
  'menu.view': ['ᠦᠵᠡᠯᠲᠡ', 'Харагдац'],
  'menu.insert': ['ᠣᠷᠣᠭᠤᠯᠬᠤ', 'Оруулах'],
  'menu.format': ['ᠬᠡᠯᠪᠡᠷᠢ', 'Формат'],
  'menu.page': ['ᠬᠠᠭᠤᠳᠠᠰᠤ', 'Хуудас'],
  'menu.table': ['ᠬᠦᠰᠦᠨᠦᠭᠲᠦ', 'Хүснэгт'],
  'menu.tool': ['ᠪᠠᠭᠠᠵᠢ', 'Хэрэгсэл'],
  'command.file.open.label': ['ᠨᠡᠭᠡᠭᠡᠬᠦ', 'Нээх'],
  'command.file.save.label': ['ᠬᠠᠳᠠᠭᠠᠯᠠᠬᠤ', 'Хадгалах'],
  'command.file.saveAs.label': ['ᠥᠭᠡᠷ᠎ᠡ ᠨᠡᠷ᠎ᠡ ᠪᠡᠷ ᠬᠠᠳᠠᠭᠠᠯᠠᠬᠤ', 'Өөр нэрээр хадгалах'],
  'command.file.print.label': ['ᠬᠡᠪᠯᠡᠬᠦ', 'Хэвлэх'],
  'command.edit.undo.label': ['ᠪᠤᠴᠠᠭᠠᠬᠤ', 'Буцаах'],
  'command.edit.redo.label': ['ᠳᠠᠬᠢᠨ ᠬᠢᠬᠦ', 'Дахин хийх'],
  'command.edit.cut.label': ['ᠬᠠᠢᠴᠢᠯᠠᠬᠤ', 'Хайчлах'],
  'command.edit.copy.label': ['ᠬᠠᠭᠤᠯᠬᠤ', 'Хуулах'],
  'command.edit.paste.label': ['ᠨᠠᠭᠠᠬᠤ', 'Буулгах'],
  'command.edit.delete.label': ['ᠤᠰᠠᠳᠬᠠᠬᠤ', 'Устгах'],
  'command.edit.selectAll.label': ['ᠪᠦᠬᠦᠨ ᠢ ᠰᠣᠩᠭᠣᠬᠤ', 'Бүгдийг сонгох'],
  'command.edit.find.label': ['ᠬᠠᠶᠢᠬᠤ', 'Хайх'],
  'command.edit.find.toolbarLabel': ['ᠬᠠᠶᠢᠬᠤ', 'Хайх'],
  'command.edit.find.tooltip': ['ᠬᠠᠶᠢᠬᠤ (Ctrl+F)', 'Хайх (Ctrl+F)'],
  'command.edit.findReplace.label': ['ᠰᠣᠯᠢᠬᠤ', 'Солих'],
  'command.edit.formatCopy.label': ['ᠬᠡᠯᠪᠡᠷᠢ ᠬᠠᠭᠤᠯᠬᠤ', 'Формат хуулах'],
  'command.edit.formatCopy.toolbarLabel': ['ᠬᠡᠯᠪᠡᠷᠢ ᠬᠠᠭᠤᠯᠬᠤ', 'Формат хуулах'],
  'command.edit.formatCopy.tooltip': ['ᠬᠡᠯᠪᠡᠷᠢ ᠬᠠᠭᠤᠯᠬᠤ (Alt+C)', 'Формат хуулах (Alt+C)'],
  'command.view.ctrlMark.label': ['ᠪᠦᠲᠦᠴᠡ ᠶᠢᠨ ᠲᠡᠮᠳᠡᠭ', 'Бүтцийн тэмдэг'],
  'command.view.ctrlMark.toolbarLabel': ['ᠪᠦᠲᠦᠴᠡ ᠶᠢᠨ ᠲᠡᠮᠳᠡᠭ', 'Бүтцийн тэмдэг'],
  'command.view.ctrlMark.tooltip': ['ᠪᠦᠲᠦᠴᠡ ᠶᠢᠨ ᠲᠡᠮᠳᠡᠭ', 'Бүтцийн тэмдэг'],
  'command.view.paraMark.label': ['ᠳᠣᠭᠣᠯ ᠮᠥᠷ ᠦᠨ ᠲᠡᠮᠳᠡᠭ', 'Догол мөрийн тэмдэг'],
  'command.view.paraMark.toolbarLabel': ['ᠳᠣᠭᠣᠯ ᠮᠥᠷ ᠦᠨ ᠲᠡᠮᠳᠡᠭ', 'Догол мөрийн тэмдэг'],
  'command.view.paraMark.tooltip': ['ᠳᠣᠭᠣᠯ ᠮᠥᠷ ᠦᠨ ᠲᠡᠮᠳᠡᠭ', 'Догол мөрийн тэмдэг'],
  'command.view.toggleGrid.label': ['ᠲᠣᠷᠠ ᠦᠵᠡᠭᠦᠯᠬᠦ', 'Тор харуулах'],
  'command.view.toggleGrid.toolbarLabel': ['ᠲᠣᠷᠠ ᠦᠵᠡᠭᠦᠯᠬᠦ', 'Тор харуулах'],
  'command.view.toggleGrid.tooltip': ['ᠲᠣᠷᠠ ᠦᠵᠡᠭᠦᠯᠬᠦ', 'Тор харуулах'],
  'command.format.charShape.label': ['ᠦᠰᠦᠭ ᠦᠨ ᠬᠡᠯᠪᠡᠷᠢ', 'Үсгийн формат'],
  'command.format.charShape.toolbarLabel': ['ᠦᠰᠦᠭ ᠦᠨ ᠬᠡᠯᠪᠡᠷᠢ', 'Үсгийн формат'],
  'command.format.charShape.tooltip': ['ᠦᠰᠦᠭ ᠦᠨ ᠬᠡᠯᠪᠡᠷᠢ', 'Үсгийн формат'],
  'command.format.paraShape.label': ['ᠳᠣᠭᠣᠯ ᠮᠥᠷ ᠦᠨ ᠬᠡᠯᠪᠡᠷᠢ', 'Догол мөрийн формат'],
  'command.format.paraShape.toolbarLabel': ['ᠳᠣᠭᠣᠯ ᠮᠥᠷ ᠦᠨ ᠬᠡᠯᠪᠡᠷᠢ', 'Догол мөрийн формат'],
  'command.format.paraShape.tooltip': ['ᠳᠣᠭᠣᠯ ᠮᠥᠷ ᠦᠨ ᠬᠡᠯᠪᠡᠷᠢ', 'Догол мөрийн формат'],
  'command.format.toggleNumbering.toolbarLabel': ['ᠳ᠋ᠤᠭᠠᠷᠯᠠᠯ', 'Дугаарлалт'],
  'command.format.toggleNumbering.tooltip': ['ᠳ᠋ᠤᠭᠠᠷᠯᠠᠯ', 'Дугаарлалт'],
  'command.format.objectProperties.label': ['ᠣᠪᠵᠧᠺᠲ ᠤᠨ ᠰᠢᠨᠵᠢ', 'Объектын шинж'],
  'command.format.objectProperties.toolbarLabel': ['ᠣᠪᠵᠧᠺᠲ ᠤᠨ ᠰᠢᠨᠵᠢ', 'Объектын шинж'],
  'command.format.objectProperties.tooltip': ['ᠣᠪᠵᠧᠺᠲ ᠤᠨ ᠰᠢᠨᠵᠢ (P)', 'Объектын шинж (P)'],
  'command.format.bold.label': ['ᠪᠦᠳᠦᠭᠦᠨ', 'Тод'],
  'command.format.italic.label': ['ᠨᠠᠯᠠᠭᠤ', 'Налуу'],
  'command.format.underline.label': ['ᠳᠣᠭᠣᠷ᠎ᠠ ᠵᠢᠷᠤᠭᠠᠰᠤ', 'Доогуур зураас'],
  'command.insert.shape.label': ['ᠳᠦᠷᠰᠦ', 'Дүрс'],
  'command.insert.shape.toolbarLabel': ['ᠳᠦᠷᠰᠦ ▾', 'Дүрс ▾'],
  'command.insert.shape.tooltip': ['ᠳᠦᠷᠰᠦ', 'Дүрс'],
  'command.insert.image.label': ['ᠵᠢᠷᠤᠭ', 'Зураг'],
  'command.insert.image.toolbarLabel': ['ᠵᠢᠷᠤᠭ', 'Зураг'],
  'command.insert.image.tooltip': ['ᠵᠢᠷᠤᠭ', 'Зураг'],
  'command.insert.symbols.label': ['ᠲᠡᠮᠳᠡᠭ', 'Тэмдэг'],
  'command.insert.symbols.toolbarLabel': ['ᠲᠡᠮᠳᠡᠭ', 'Тэмдэг'],
  'command.insert.symbols.tooltip': ['ᠲᠡᠮᠳᠡᠭ', 'Тэмдэг'],
  'command.insert.hyperlink.label': ['ᠬᠣᠯᠪᠣᠭᠠᠰᠤ', 'Холбоос'],
  'command.insert.hyperlink.toolbarLabel': ['ᠬᠣᠯᠪᠣᠭᠠᠰᠤ', 'Холбоос'],
  'command.insert.hyperlink.tooltip': ['ᠬᠣᠯᠪᠣᠭᠠᠰᠤ', 'Холбоос'],
  'command.table.create.label': ['ᠬᠦᠰᠦᠨᠦᠭᠲᠦ', 'Хүснэгт'],
  'command.table.create.toolbarLabel': ['ᠬᠦᠰᠦᠨᠦᠭᠲᠦ', 'Хүснэгт'],
  'command.table.create.tooltip': ['ᠬᠦᠰᠦᠨᠦᠭᠲᠦ', 'Хүснэгт'],
  'command.format.levelIncrease.toolbarLabel': ['ᠳᠡᠰ ▲', 'Түвшин ▲'],
  'command.format.levelDecrease.toolbarLabel': ['ᠳᠡᠰ ▼', 'Түвшин ▼'],
  'ui.iconToolbarViewport.toolbarLabel.x05c63e': ['ᠬᠠᠢᠴᠢᠯᠠᠬᠤ', 'Хайчлах'],
  'ui.iconToolbarViewport.toolbarLabel.x06e1ec': ['ᠬᠠᠭᠤᠯᠬᠤ', 'Хуулах'],
  'ui.iconToolbarViewport.toolbarLabel.x5d1ad0': ['ᠨᠠᠭᠠᠬᠤ', 'Буулгах'],
  'ui.tbBullet.toolbarLabel': ['ᠵᠢᠭᠰᠠᠭᠠᠯᠲᠠ ᠶᠢᠨ ᠲᠡᠮᠳᠡᠭ', 'Жагсаалтын тэмдэг'],
  'ui.tbBullet.tooltip': ['ᠵᠢᠭᠰᠠᠭᠠᠯᠲᠠ ᠶᠢᠨ ᠲᠡᠮᠳᠡᠭ', 'Жагсаалтын тэмдэг'],
  'ui.fontLang.option.all': ['ᠦᠰᠦᠭ ᠦᠨ ᠪᠦᠷᠢᠳᠡᠯ', 'Фонтын багц'],
  'ui.sbMode.label': ['ᠣᠷᠣᠭᠤᠯᠬᠤ', 'Оруулах'],
  'ui.sbMode.label.overwrite': ['ᠳᠡᠭᠡᠷ᠎ᠡ ᠨᠢ ᠪᠢᠴᠢᠬᠦ', 'Дарж бичих'],
  'ui.sbPage.label': ['ᠬᠠᠭᠤᠳᠠᠰᠤ 1 / 1', 'Хуудас 1 / 1'],
  'ui.sbPage.text': ['ᠬᠠᠭᠤᠳᠠᠰᠤ {p1} / {p2}', 'Хуудас {p1} / {p2}'],
  'ui.sbSection.label': ['ᠬᠡᠰᠡᠭ 1 / 1', 'Хэсэг 1 / 1'],
  'ui.sbSection.text': ['ᠬᠡᠰᠡᠭ {p1} / {p2}', 'Хэсэг {p1} / {p2}'],
  'ui.sbMessage.filePages': ['{p1} · ᠬᠠᠭᠤᠳᠠᠰᠤ {p2}', '{p1} · Хуудас {p2}'],
  'ui.sbMessage.filePagesTimed': ['{p1} · ᠬᠠᠭᠤᠳᠠᠰᠤ {p2} ({p3}ms)', '{p1} · Хуудас {p2} ({p3} мс)'],
}

const locale = new URLSearchParams(globalThis.location?.search).get('ieumLocale')
const column = locale === 'mn-Mong' ? 0 : locale === 'mn-Cyrl' ? 1 : -1

export const mongolianStudioLabels =
  column < 0
    ? {}
    : Object.fromEntries(Object.entries(labels).map(([key, values]) => [key, values[column]]))

export function applyMongolianStudioChrome() {
  if (column < 0) return
  const { document } = globalThis
  document.documentElement.lang = locale
  if (locale !== 'mn-Mong' || document.getElementById('ieum-mongolian-chrome')) return
  const style = document.createElement('style')
  style.id = 'ieum-mongolian-chrome'
  style.textContent = `
    @font-face {
      font-family: TodOfficeMongolian;
      src: url('genoffice-docx-media://template-fonts/NotoSansMongolian-Regular.ttf') format('truetype');
      unicode-range: U+1800-18AF, U+202F;
      font-display: swap;
    }
    html:lang(mn-Mong) body,
    html:lang(mn-Mong) #status-bar {
      font-family: TodOfficeMongolian, var(--font-family-ui);
    }
  `
  document.head.appendChild(style)
}
