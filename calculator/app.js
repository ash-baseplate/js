// DOM Elements with null checks
const getElement = (selector, method = "querySelector") => {
  try {
    return method === "getElementById"
      ? document.getElementById(selector)
      : document.querySelector(selector);
  } catch (e) {
    console.error(`Failed to get element: ${selector}`, e);
    return null;
  }
};

let currOpDisplay = getElement(".currOp");
let btnContainer = getElement("numpad", "getElementById");
let display = getElement("display", "getElementById");
let historyBtn = getElement(".history-btn");

// Validate critical elements exist
if (!btnContainer || !display) {
  console.error(
    "Critical DOM elements not found. Calculator may not function properly.",
  );
}

const createInitialState = () => {
  return {
    currInput: "0",
    prevInput: null,
    operator: null,
    shouldResetScreen: false,
    error: false,
    history: [],
  };
};

let state = createInitialState();

const formatDisplayValue = (value) => {
  // Handle error state
  if (value === "ERROR") return "ERROR";

  // Handle very long strings (prevent visual overflow)
  if (value.length > 14) {
    // For very large numbers, use scientific notation
    const num = parseFloat(value);
    if (!isNaN(num) && (Math.abs(num) > 1e10 || Math.abs(num) < 1e-6)) {
      return num.toExponential(6);
    }
    return value.slice(0, 14);
  }

  // Handle floating point precision issues
  if (value !== "0" && !value.endsWith(".") && value.includes(".")) {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      // Round to 10 decimal places to fix floating point errors like 0.1 + 0.2
      const rounded = Math.round(num * 10000000000) / 10000000000;
      return rounded.toString();
    }
  }

  return value;
};

const updateOperatorDisplay = () => {
  if (!currOpDisplay) return; // Safety check

  // Show current operator or empty if none
  if (state.operator) {
    currOpDisplay.textContent = `op: ${state.operator}`;
  } else {
    currOpDisplay.textContent = "op: ";
  }
};

const render = () => {
  if (!display) return; // Safety check

  const displayValue = formatDisplayValue(state.currInput);
  display.textContent = displayValue;

  // Update operator display
  updateOperatorDisplay();
};

const clearDisplay = () => {
  state.currInput = "0";
  state.prevInput = null;
  state.operator = null;
  state.shouldResetScreen = false;
  state.error = false;
  render();
  updateOperatorDisplay(); // Ensure operator display is cleared
};

const addToHistory = (expression, result) => {
  const timestamp = new Date().toLocaleTimeString();
  state.history.push({
    expression,
    result,
    timestamp,
  });

  // Keep only last 20 calculations
  if (state.history.length > 20) {
    state.history.shift();
  }

  // Save to localStorage
  saveHistoryToStorage();
};

const saveHistoryToStorage = () => {
  try {
    localStorage.setItem("calculatorHistory", JSON.stringify(state.history));
  } catch (e) {
    console.error("Failed to save history to localStorage:", e);
  }
};

const loadHistoryFromStorage = () => {
  try {
    const saved = localStorage.getItem("calculatorHistory");
    if (saved) {
      state.history = JSON.parse(saved);
    }
  } catch (e) {
    console.error("Failed to load history from localStorage:", e);
    state.history = [];
  }
};

const showHistory = () => {
  if (state.history.length === 0) {
    alert("No history yet");
    return;
  }

  let historyText =
    "Calculation History:\n\n" +
    state.history
      .map((entry) => `${entry.expression} = ${entry.result}`)
      .join("\n");

  alert(historyText);
};

const numHandler = (value) => {
  // Validate input
  if (!value || typeof value !== "string") return;

  // Clear error state on number input
  if (state.error) {
    state.error = false;
    state.currInput = "0";
    state.operator = null;
    state.prevInput = null;
  }

  // Prevent multiple decimals in current input
  if (value === "." && state.currInput.includes(".")) return;

  // Prevent decimal at start (convert "." to "0.")
  if (value === "." && state.currInput === "0") {
    state.currInput = "0.";
    render();
    return;
  }

  // Prevent input from getting too long (increased to 14 for better UX)
  const maxLength = 14;
  if (state.currInput.length >= maxLength && !state.shouldResetScreen) {
    // Optionally: show subtle feedback (could add console log or CSS animation)
    return;
  }

  if (state.shouldResetScreen) {
    // Starting fresh number after operator
    if (value === ".") {
      state.currInput = "0.";
    } else {
      state.currInput = value;
    }
    state.shouldResetScreen = false;
  } else {
    // Handle leading zeros: prevent "00", but allow "0.5" and "0.1"
    if (state.currInput === "0") {
      if (value === ".") {
        state.currInput = "0.";
      } else {
        state.currInput = value;
      }
    } else {
      state.currInput += value;
    }
  }
  render();
};

const operatorHandler = (value) => {
  // Don't allow operations in error state
  if (state.error) {
    clearDisplay();
    return;
  }

  // If user hasn't entered a number yet after previous operator, just replace it
  if (state.shouldResetScreen && state.operator !== null) {
    state.operator = value;
    render();
    return;
  }

  // If there's a pending operation, evaluate it first
  if (state.operator !== null && !state.shouldResetScreen) {
    evaluate();
  }

  state.operator = value;

  state.prevInput = state.currInput;
  state.shouldResetScreen = true;
  render(); // This will call updateOperatorDisplay() automatically
};
const handleUtils = (value) => {
  if (!value) return;

  const num = parseFloat(state.currInput);
  if (isNaN(num)) {
    console.warn("Invalid number for utility operation");
    return;
  }

  switch (value) {
    case "+/-":
      state.currInput = (num * -1).toString();
      render();
      break;
    case "%":
      state.currInput = (num / 100).toString();
      render();
      break;
    default:
      return;
  }
};
const evaluate = () => {
  // Prevent evaluation in incomplete states
  if (!state.prevInput || !state.operator) {
    return;
  }

  const prev = parseFloat(state.prevInput);
  const curr = parseFloat(state.currInput);

  // Validate parsed numbers
  if (isNaN(prev) || isNaN(curr)) {
    state.error = true;
    state.currInput = "ERROR";
    state.prevInput = null;
    state.operator = null;
    state.shouldResetScreen = true;
    render();
    return;
  }

  // Handle division by zero
  if (state.operator === "/" && curr === 0) {
    state.error = true;
    state.currInput = "ERROR";
    state.prevInput = null;
    state.operator = null;
    state.shouldResetScreen = true;
    render();
    return;
  }

  let result;
  switch (state.operator) {
    case "+":
      result = prev + curr;
      break;
    case "-":
      result = prev - curr;
      break;
    case "*":
      result = prev * curr;
      break;
    case "/":
      result = prev / curr;
      break;

    default:
      return;
  }

  // Handle invalid results (NaN, Infinity)
  if (!isFinite(result)) {
    state.error = true;
    state.currInput = "ERROR";
    state.prevInput = null;
    state.operator = null;
    state.shouldResetScreen = true;
    render();
    return;
  }

  // Save to history
  const expression = `${prev} ${state.operator} ${curr}`;
  const resultStr = result.toString();
  addToHistory(expression, resultStr);

  state.currInput = resultStr;
  state.prevInput = null;
  state.operator = null;
  state.error = false;
  state.shouldResetScreen = true;
  render();
};

// Event delegation with safety checks
if (btnContainer) {
  btnContainer.addEventListener("click", (e) => {
    const button = e.target.closest("button");

    if (!button || !button.dataset) return;

    const value = button.dataset.value;
    if (!value) return; // Skip if no value attribute

    try {
      if (value === "AC") {
        clearDisplay();
      } else if (value === "=") {
        evaluate();
      } else if (button.classList.contains("num")) {
        numHandler(value);
      } else if (button.classList.contains("op")) {
        operatorHandler(value);
      } else if (button.classList.contains("util")) {
        handleUtils(value);
      }
    } catch (err) {
      console.error("Error handling button click:", err);
    }
  });
} else {
  console.error("Numpad container not found. Button input disabled.");
}

// Keyboard support with error handling
document.addEventListener("keydown", (e) => {
  try {
    // Prevent default behavior for keys we handle
    if (
      /^[0-9+\-*/.=]$/.test(e.key) ||
      e.key === "Enter" ||
      e.key === "Escape" ||
      e.key === "Backspace"
    ) {
      e.preventDefault();
    }

    // Number keys
    if (/^[0-9.]$/.test(e.key)) {
      numHandler(e.key);
    }
    // Operators - use array includes for cleaner code
    else if (["+", "-", "*", "/"].includes(e.key)) {
      operatorHandler(e.key);
    }
    // Equals / Enter
    else if (e.key === "Enter" || e.key === "=") {
      evaluate();
    }
    // Clear / Escape
    else if (e.key === "Escape") {
      clearDisplay();
    }
    // Backspace - delete last digit
    else if (e.key === "Backspace") {
      // Clear error state on backspace
      if (state.error) {
        clearDisplay();
        return;
      }

      if (state.currInput.length > 1) {
        state.currInput = state.currInput.slice(0, -1);

        // Handle edge case: "0." becomes "0" after backspace
        if (state.currInput === "0.") {
          state.currInput = "0";
        }
      } else {
        state.currInput = "0";
      }
      render();
    }
  } catch (err) {
    console.error("Error handling keyboard input:", err);
  }
});

// Add history button listener with null check
if (historyBtn) {
  historyBtn.addEventListener("click", showHistory);
} else {
  console.warn("History button not found. History functionality disabled.");
}

// Initialize - load history from storage
loadHistoryFromStorage();
