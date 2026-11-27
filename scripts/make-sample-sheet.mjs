// Writes tests/sample-recipes.xlsx: a SYNTHETIC workbook in the recipe-book layout (not real recipes).
import * as XLSX from 'xlsx';
const dishTab = [
  ['MAIN COURSE'], [],
  ['Sample Chilli Paneer'], ['S.No', 'Description', 'Qty', 'Unit', 'Price', 'Total Amount'],
  [1, 'Paneer ', 250, 'GM', 400, 100], [2, 'Capsicum', 80, 'GM', 60, 4.8], [3, 'Soy sauce', 20, 'ML', 150, 3], [4, 'House stir-fry sauce', 60, 'ML', '', '#REF!'], ['', 'Total Amount', '', '', '', 107.8, '', 'Cost Rate', 107.8, 'Sale Rate', 320, 'Cost %', '#DIV/0!'], [],
  ['Sample Reversed Columns Dish'], ['S.No', 'Description', 'Unit', 'Qty', 'Price'],
  [1, 'Capsicum', 'GM', 120, 60], [2, 'Salt', 'GM', '#REF!', 20], [], [],
  ['Sample Empty Template'], ['S.No', 'Description', 'Qty', 'Unit', 'Price'], [1, '', '', '', ''], [2, '', '', '', ''],
];
const sauceTab = [
  ['House Stir-Fry Sauce'], ['S.No', 'Description', 'Qty', 'Unit', 'Price'], [1, 'Soy sauce', 200, 'ML', 150], [2, 'Sugar', 50, 'GM', 40], ['', 'Total Amount', '', '', '', 30],
  ['Simmer until it coats a spoon.'], [],
];
const master = [['KITCHEN STORE'], ['Description', 'Unit', 'Pack size', 'Rate', 'Yield'], ['Paneer', 'KG', 1, 400, 0.95], ['Capsicum', 'KG', 1, 60, 0.85], ['Soy sauce', 'LTR', 1, 150, 1], ['Salt', 'KG', '', '', '']];
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(dishTab), 'Dishes'); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sauceTab), 'Sauces'); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(master), 'Ingredient master');
XLSX.writeFile(wb, 'tests/sample-recipes.xlsx'); console.log('written');
