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


function updateDisplay() {
    expressionDisplay.textContent = expression.join(" ");

    const displayValue = currentInput || expression.at(-1) || "0";

    resultDisplay.textContent = displayValue;
}

function calculate() {
    const firstNumber = Number(expression[0]);
    const operator = expression[1];
    const secondNumber = Number(currentInput);

    let result;

    switch (operator) {
        case "+":
            result = firstNumber + secondNumber;
            break;

        case "-":
            result = firstNumber - secondNumber;
            break;

        case "*":
            result = firstNumber * secondNumber;
            break;

        case "/":
            result = firstNumber / secondNumber;
            break;
    }

    currentInput = String(result);

    expression = [];

    updateDisplay();
}

equalsButton.addEventListener("click", () => {
    if (expression.length === 0 || currentInput === "") {
        return;
    }

    calculate();
});

numberButtons.forEach(button => {
    button.addEventListener("click", () => {
        const value = button.dataset.number;

        // Handle decimal point
        if (value === ".") {

            if (currentInput.includes(".")) {
                return;
            }

            if (currentInput === "") {
                currentInput = "0";
            }
        }

        currentInput += value;

        updateDisplay();
    });
});

operatorButtons.forEach(button => {
    button.addEventListener("click", () => {
        if (currentInput === "" && expression.length === 0) {
            return;
        }

        const operator = button.dataset.operator;

        if (currentInput === "") {
            if (["+", "-", "*", "/"].includes(expression.at(-1))) {
                expression[expression.length - 1] = operator;
            }

            updateDisplay();
            return;
        }

        expression.push(currentInput);
        expression.push(operator);

        currentInput = "";

        updateDisplay();
    });
});

clearButton.addEventListener("click", () => {
    currentInput = "";
    expression = [];

    updateDisplay();
});

deleteButton.addEventListener("click", () => {
    currentInput = currentInput.slice(0, -1);

    updateDisplay();
});

