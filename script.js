// Display elements
const expressionDisplay = document.querySelector("#expression");
const resultDisplay = document.querySelector("#result");

// Calculator buttons
const numberButtons = document.querySelectorAll("[data-number]");
const operatorButtons = document.querySelectorAll("[data-operator]");

// Function buttons
const clearButton = document.querySelector('[data-action="clear"]');
const deleteButton = document.querySelector('[data-action="delete"]');
const equalsButton = document.querySelector('[data-action="calculate"]');

// Variables
let currentInput = "";
let expression = [];
let hasError = false;

let lastOperator = "";
let lastOperand = "";

// Update calculator display
function updateDisplay() {
    expressionDisplay.textContent = expression.join(" ");

    const displayValue = currentInput || expression.at(-1) || "0";

    resultDisplay.textContent = displayValue;
}


// Format calculation results
function formatResult(number) {
    if (!Number.isFinite(number)) {
        return "Error";
    }

    return String(Number(number.toFixed(10)));
}


// Number button event listener
numberButtons.forEach(button => {
    button.addEventListener("click", () => {

        if (hasError) {
            currentInput = "";
            expression = [];
            hasError = false;
            lastOperator = "";
            lastOperand = "";
        }

        const value = button.dataset.number;

        // Handle decimal point
        if (value === ".") {

            if (currentInput.includes(".")) {
                return;
            }

            if (currentInput === "" || currentInput === "-") {
                currentInput += "0";
            }
        }

        currentInput += value;

        updateDisplay();
    });
});


// Operator button event listener
operatorButtons.forEach(button => {
    button.addEventListener("click", () => {

        const operator = button.dataset.operator;

        // Clear previous repeated-equals memory
        if (currentInput !== "" && expression.length === 0) {
            lastOperator = "";
            lastOperand = "";
        } 

        // Handle percentage
        if (operator === "%") {

            if (currentInput === "" || currentInput === "-") {
                return;
            }

            currentInput = formatResult(Number(currentInput) / 100);

            updateDisplay();
            return;
        }

        // Allow negative numbers
        if (
            operator === "-" &&
            currentInput === "" &&
            (
                expression.length === 0 ||
                ["+", "-", "*", "/"].includes(expression.at(-1))
            )
        ) {
            currentInput = "-";
            updateDisplay();
            return;
        }

        // Prevent operator before first number
        if (currentInput === "" && expression.length === 0) {
            return;
        }

        // Replace previous operator
        if (currentInput === "") {

            if (["+", "-", "*", "/"].includes(expression.at(-1))) {
                expression[expression.length - 1] = operator;
            }

            updateDisplay();
            return;
        }

        // Store current number and operator
        expression.push(currentInput);
        expression.push(operator);

        currentInput = "";

        updateDisplay();
    });
});


// Clear button (AC)
clearButton.addEventListener("click", () => {

    currentInput = "";
    expression = [];
    hasError = false;

    lastOperator = "";
    lastOperand = "";

    updateDisplay();
});


// Delete button (DEL)
deleteButton.addEventListener("click", () => {

    if (hasError) {
        currentInput = "";
        expression = [];
        hasError = false;
    }

    else if (currentInput !== "") {

        // Delete last character
        currentInput = currentInput.slice(0, -1);
    }

    else if (expression.length > 0) {

        // Remove last operator
        expression.pop();

        // Restore previous number
        if (expression.length > 0) {
            currentInput = expression.pop();
        }
    }

    updateDisplay();
});


// Calculation function
function calculate() {

    // Combine expression and current input
    const tokens = [...expression, currentInput];

    // Validate expression
    // Validate expression
    if (tokens.length < 3) {
        return;
    }

    // Check that number positions contain valid numbers
    for (let i = 0; i < tokens.length; i += 2) {
        if (tokens[i] === "" || tokens[i] === "-" || !Number.isFinite(Number(tokens[i]))) {
            return;
        }
    }
    // Separate numbers and operators
    const numbers = [Number(tokens[0])];
    const operators = [];

    // First pass: multiplication and division
    for (let i = 1; i < tokens.length; i += 2) {

        const operator = tokens[i];
        const nextNumber = Number(tokens[i + 1]);

        if (!Number.isFinite(nextNumber)) {
            currentInput = "Error";
            hasError = true;
            expression = [];
            updateDisplay();
            return;
        }

        if (operator === "*") {

            numbers[numbers.length - 1] *= nextNumber;
        }

        else if (operator === "/") {

            if (nextNumber === 0) {
                currentInput = "Error";
                hasError = true;
                expression = [];
                updateDisplay();
                return;
            }

            numbers[numbers.length - 1] /= nextNumber;
        }

        else {

            operators.push(operator);
            numbers.push(nextNumber);
        }
    }

    // Second pass: addition and subtraction
    let result = numbers[0];

    for (let i = 0; i < operators.length; i++) {

        if (operators[i] === "+") {
            result += numbers[i + 1];
        }

        else if (operators[i] === "-") {
            result -= numbers[i + 1];
        }
    }

    // Handle invalid results
    if (!Number.isFinite(result)) {
        currentInput = "Error";
        hasError = true;
        expression = [];
        updateDisplay();
        return;
    }

    // Update calculator
    currentInput = formatResult(result);
    expression = [];

    updateDisplay();
}


// Equals button
equalsButton.addEventListener("click", () => {

    // Repeat the previous operation
    if (expression.length === 0 && currentInput !== "" && lastOperator !== "") {

        const result = Number(currentInput);
        const operand = Number(lastOperand);

        if (lastOperator === "+") currentInput = formatResult(result + operand);
        if (lastOperator === "-") currentInput = formatResult(result - operand);
        if (lastOperator === "*") currentInput = formatResult(result * operand);
        if (lastOperator === "/") {
            if (operand === 0) {
                currentInput = "Error";
                hasError = true;
            } else {
                currentInput = formatResult(result / operand);
            }
        }

        updateDisplay();
        return;
    }

    if (expression.length === 0 || currentInput === "" || currentInput === "-") {
        return;
    }

    // Remember the last operator and operand
    lastOperator = expression.at(-1);
    lastOperand = currentInput;

    calculate();
});


// Keyboard support
document.addEventListener("keydown", (event) => {

    // Number and decimal input
    if ((event.key >= "0" && event.key <= "9") || event.key === ".") {

        const button = document.querySelector(
            `[data-number="${event.key}"]`
        );

        button.click();
    }

    // Arithmetic operators
    if (["+", "-", "*", "/"].includes(event.key)) {

        const button = document.querySelector(
            `[data-operator="${event.key}"]`
        );

        button.click();
    }

    // Percentage
    if (event.key === "%") {
        document.querySelector('[data-operator="%"]').click();
    }

    // Calculate
    if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        equalsButton.click();
    }

    // Delete
    if (event.key === "Backspace") {
        event.preventDefault();
        deleteButton.click();
    }

    // Clear
    if (event.key === "Escape") {
        clearButton.click();
    }
});

