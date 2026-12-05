const display = document.getElementById("display");
const keypad = document.querySelector(".keypad");

let currentValue = "0";
let storedValue = null;
let pendingOperator = null;
let waitingForOperand = false;
let justCalculated = false;

function render() {
  display.textContent = currentValue;
}

function formatResult(number) {
  if (!Number.isFinite(number)) return "Error";
  return String(Number(number.toPrecision(11)));
}

function inputDigit(digit) {
  if (currentValue === "Error" || waitingForOperand || justCalculated) {
    currentValue = digit;
    waitingForOperand = false;
    justCalculated = false;
  } else {
    currentValue = currentValue === "0" ? digit : currentValue + digit;
  }
  render();
}

function chooseOperator(operator) {
  if (currentValue === "Error") return;
  const inputValue = Number(currentValue);

  if (pendingOperator && !waitingForOperand) {
    const result = calculate(storedValue, inputValue, pendingOperator);
    currentValue = formatResult(result);
    storedValue = result;
    render();
  } else {
    storedValue = inputValue;
  }

  pendingOperator = operator;
  waitingForOperand = true;
  justCalculated = false;
}

function calculate(a, b, operator) {
  switch (operator) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? NaN : a / b;
    default: return b;
  }
}

function handleEquals() {
  if (!pendingOperator || storedValue === null || currentValue === "Error") return;
  const result = calculate(storedValue, Number(currentValue), pendingOperator);
  currentValue = formatResult(result);
  storedValue = null;
  pendingOperator = null;
  waitingForOperand = true;
  justCalculated = true;
  render();
}

function clearCalculator() {
  currentValue = "0";
  storedValue = null;
  pendingOperator = null;
  waitingForOperand = false;
  justCalculated = false;
  render();
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number !== undefined) {
    inputDigit(button.dataset.number);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else if (button.dataset.action === "clear") {
    clearCalculator();
  } else if (button.dataset.action === "equals") {
    handleEquals();
  }
});

document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (/^[0-9]$/.test(key)) {
    inputDigit(key);
  } else if (key === "+" || key === "-") {
    chooseOperator(key);
  } else if (key === "*" || key.toLowerCase() === "x") {
    chooseOperator("*");
  } else if (key === "/") {
    event.preventDefault();
    chooseOperator("/");
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    handleEquals();
  } else if (key === "Escape" || key === "Delete") {
    clearCalculator();
  } else if (key === "Backspace") {
    if (currentValue.length > 1 && currentValue !== "Error") {
      currentValue = currentValue.slice(0, -1);
    } else {
      currentValue = "0";
    }
    render();
  } else if (key === ".") {
    if (waitingForOperand || justCalculated) {
      currentValue = "0.";
      waitingForOperand = false;
      justCalculated = false;
    } else if (!currentValue.includes(".") && currentValue !== "Error") {
      currentValue += ".";
    }
    render();
  }
});

render();
