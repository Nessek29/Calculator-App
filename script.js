// Calculator state
let currentExpression = '0';
let currentResult = '0';
let history = [];

// DOM elements
const expressionDisplay = document.getElementById('expression');
const resultDisplay = document.getElementById('result');
const historyList = document.getElementById('historyList');
const themeBtn = document.getElementById('themeBtn');

// Initialize calculator
document.addEventListener('DOMContentLoaded', function() {
    loadHistory();
    updateDisplay();
    setupKeyboardSupport();
});

// Theme toggle functionality
themeBtn.addEventListener('click', function() {
    document.body.classList.toggle('dark-theme');
    const icon = this.querySelector('i');
    icon.classList.toggle('fa-moon');
    icon.classList.toggle('fa-sun');
    
    // Save theme preference
    localStorage.setItem('calculator-theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
});

// Load saved theme
const savedTheme = localStorage.getItem('calculator-theme');
if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    const icon = themeBtn.querySelector('i');
    icon.classList.remove('fa-moon');
    icon.classList.add('fa-sun');
}

// Append to expression
function appendToExpression(value) {
    // Add button press animation
    event.target.classList.add('btn-pressed');
    setTimeout(() => {
        event.target.classList.remove('btn-pressed');
    }, 100);

    // Handle different input types
    if (value === '.' && currentExpression.includes('.')) {
        return; // Prevent multiple decimal points
    }
    
    if (currentExpression === '0' && value !== '.') {
        currentExpression = value;
    } else {
        currentExpression += value;
    }
    
    updateDisplay();
    calculateResult();
}

// Calculate result in real-time
function calculateResult() {
    try {
        if (currentExpression === '0' || currentExpression === '') {
            currentResult = '0';
            return;
        }
        
        // Replace display symbols with calculation symbols
        let expression = currentExpression.replace(/×/g, '*');
        
        // Validate expression
        if (isValidExpression(expression)) {
            const result = Function('"use strict"; return (' + expression + ')')();
            currentResult = formatNumber(result);
        } else {
            currentResult = 'Error';
        }
    } catch (error) {
        currentResult = 'Error';
    }
    
    updateDisplay();
}

// Validate mathematical expression
function isValidExpression(expr) {
    // Basic validation for mathematical expressions
    const validChars = /^[0-9+\-*/.()\s]+$/;
    return validChars.test(expr) && expr.length > 0;
}

// Format number for display
function formatNumber(num) {
    if (isNaN(num) || !isFinite(num)) {
        return 'Error';
    }
    
    // Handle very large or very small numbers
    if (Math.abs(num) > 1e15 || (Math.abs(num) < 1e-10 && num !== 0)) {
        return num.toExponential(6);
    }
    
    // Format as integer if it's a whole number
    if (num % 1 === 0) {
        return num.toString();
    }
    
    // Format with appropriate decimal places
    return parseFloat(num.toPrecision(10)).toString();
}

// Calculate final result
function calculate() {
    try {
        if (currentExpression === '0' || currentExpression === '') {
            return;
        }
        
        // Replace display symbols with calculation symbols
        let expression = currentExpression.replace(/×/g, '*');
        
        if (isValidExpression(expression)) {
            const result = Function('"use strict"; return (' + expression + ')')();
            const formattedResult = formatNumber(result);
            
            // Add to history
            addToHistory(currentExpression, formattedResult);
            
            // Update displays
            currentExpression = formattedResult;
            currentResult = formattedResult;
            updateDisplay();
        } else {
            showError();
        }
    } catch (error) {
        showError();
    }
}

// Show error state
function showError() {
    resultDisplay.classList.add('error');
    currentResult = 'Error';
    updateDisplay();
    
    setTimeout(() => {
        resultDisplay.classList.remove('error');
    }, 1000);
}

// Clear all
function clearAll() {
    currentExpression = '0';
    currentResult = '0';
    updateDisplay();
}

// Clear entry
function clearEntry() {
    if (currentExpression.length > 1) {
        currentExpression = currentExpression.slice(0, -1);
    } else {
        currentExpression = '0';
    }
    updateDisplay();
    calculateResult();
}

// Delete last character
function deleteLast() {
    if (currentExpression.length > 1) {
        currentExpression = currentExpression.slice(0, -1);
    } else {
        currentExpression = '0';
    }
    updateDisplay();
    calculateResult();
}

// Update display
function updateDisplay() {
    expressionDisplay.textContent = currentExpression;
    resultDisplay.textContent = currentResult;
}

// Add to history
function addToHistory(expression, result) {
    const historyItem = {
        expression: expression,
        result: result,
        timestamp: new Date()
    };
    
    history.unshift(historyItem);
    
    // Keep only last 20 calculations
    if (history.length > 20) {
        history = history.slice(0, 20);
    }
    
    saveHistory();
    updateHistoryDisplay();
}

// Update history display
function updateHistoryDisplay() {
    if (history.length === 0) {
        historyList.innerHTML = '<p class="no-history">No calculations yet</p>';
        return;
    }
    
    historyList.innerHTML = history.map(item => `
        <div class="history-item" onclick="useHistoryResult('${item.result}')">
            <div class="history-expression">${item.expression}</div>
            <div class="history-result">= ${item.result}</div>
        </div>
    `).join('');
}

// Use history result
function useHistoryResult(result) {
    currentExpression = result;
    currentResult = result;
    updateDisplay();
}

// Clear history
function clearHistory() {
    history = [];
    saveHistory();
    updateHistoryDisplay();
}

// Save history to localStorage
function saveHistory() {
    localStorage.setItem('calculator-history', JSON.stringify(history));
}

// Load history from localStorage
function loadHistory() {
    const savedHistory = localStorage.getItem('calculator-history');
    if (savedHistory) {
        try {
            history = JSON.parse(savedHistory);
            updateHistoryDisplay();
        } catch (error) {
            history = [];
        }
    }
}

// Keyboard support
function setupKeyboardSupport() {
    document.addEventListener('keydown', function(event) {
        // Prevent default behavior for calculator keys
        if (isCalculatorKey(event.key)) {
            event.preventDefault();
        }
        
        // Handle number keys
        if (event.key >= '0' && event.key <= '9') {
            appendToExpression(event.key);
        }
        
        // Handle decimal point
        if (event.key === '.') {
            appendToExpression('.');
        }
        
        // Handle operators
        if (event.key === '+') {
            appendToExpression('+');
        }
        if (event.key === '-') {
            appendToExpression('-');
        }
        if (event.key === '*') {
            appendToExpression('×');
        }
        if (event.key === '/') {
            appendToExpression('/');
        }
        
        // Handle equals
        if (event.key === 'Enter' || event.key === '=') {
            calculate();
        }
        
        // Handle clear
        if (event.key === 'Escape') {
            clearAll();
        }
        
        // Handle backspace
        if (event.key === 'Backspace') {
            deleteLast();
        }
    });
}

// Check if key is used by calculator
function isCalculatorKey(key) {
    const calculatorKeys = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 
                           '+', '-', '*', '/', '.', 'Enter', '=', 'Escape', 'Backspace'];
    return calculatorKeys.includes(key);
}

// Add visual feedback for button presses
document.addEventListener('DOMContentLoaded', function() {
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function() {
            this.classList.add('btn-pressed');
            setTimeout(() => {
                this.classList.remove('btn-pressed');
            }, 100);
        });
    });
});

// Add hover effects
document.addEventListener('DOMContentLoaded', function() {
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
        });
        
        button.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
});
