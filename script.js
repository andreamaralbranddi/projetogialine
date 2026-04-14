/**
 * Modern Calculator - Script Principal
 * Lógica completa da calculadora com suporte a teclado e animações.
 */

(function () {
    'use strict';

    // === DOM Elements ===
    const displayCurrent = document.getElementById('display-current');
    const displayExpression = document.getElementById('display-expression');
    const buttonsGrid = document.querySelector('.buttons-grid');

    // === State ===
    let currentValue = '0';
    let previousValue = '';
    let operator = null;
    let shouldResetDisplay = false;
    let lastResult = null;

    // === Formatting ===
    function formatDisplay(value) {
        if (value === 'Error') return 'Error';

        const str = String(value);

        // If it contains a decimal point, don't locale-format the fractional part
        if (str.includes('.')) {
            const [intPart, decPart] = str.split('.');
            const sign = intPart.startsWith('-') ? '-' : '';
            const absInt = intPart.replace('-', '');
            const formattedInt = absInt.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
            return sign + formattedInt + '.' + decPart;
        }

        const sign = str.startsWith('-') ? '-' : '';
        const absStr = str.replace('-', '');
        const formatted = absStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return sign + formatted;
    }

    function updateDisplay() {
        const formatted = formatDisplay(currentValue);
        displayCurrent.textContent = formatted;

        // Shrink text if too long
        displayCurrent.classList.remove('shrink', 'shrink-more');
        if (formatted.length > 14) {
            displayCurrent.classList.add('shrink-more');
        } else if (formatted.length > 10) {
            displayCurrent.classList.add('shrink');
        }
    }

    function updateExpression() {
        if (operator && previousValue !== '') {
            displayExpression.textContent = `${formatDisplay(previousValue)} ${operator}`;
        } else {
            displayExpression.textContent = '';
        }
    }

    // === Actions ===
    function inputNumber(num) {
        if (shouldResetDisplay) {
            currentValue = num;
            shouldResetDisplay = false;
        } else {
            if (currentValue === '0' && num !== '.') {
                currentValue = num;
            } else {
                // Limit input length
                if (currentValue.replace(/[^0-9]/g, '').length >= 15) return;
                currentValue += num;
            }
        }
        updateDisplay();
    }

    function inputDecimal() {
        if (shouldResetDisplay) {
            currentValue = '0.';
            shouldResetDisplay = false;
            updateDisplay();
            return;
        }
        if (!currentValue.includes('.')) {
            currentValue += '.';
            updateDisplay();
        }
    }

    function inputOperator(op) {
        if (currentValue === 'Error') return;

        // Remove active state from all accent buttons
        document.querySelectorAll('.btn-accent').forEach(b => b.classList.remove('active'));

        if (operator && !shouldResetDisplay) {
            calculate();
        }

        previousValue = currentValue;
        operator = op;
        shouldResetDisplay = true;

        // Add active state to clicked operator
        const opBtns = document.querySelectorAll('.btn-accent');
        opBtns.forEach(btn => {
            if (btn.dataset.value === op) {
                btn.classList.add('active');
            }
        });

        updateExpression();
    }

    function calculate() {
        if (!operator || previousValue === '') return;

        const prev = parseFloat(previousValue);
        const curr = parseFloat(currentValue);
        let result;

        switch (operator) {
            case '+':
                result = prev + curr;
                break;
            case '−':
                result = prev - curr;
                break;
            case '×':
                result = prev * curr;
                break;
            case '÷':
                if (curr === 0) {
                    currentValue = 'Error';
                    previousValue = '';
                    operator = null;
                    shouldResetDisplay = true;
                    displayExpression.textContent = 'Divisão por zero';
                    updateDisplay();
                    return;
                }
                result = prev / curr;
                break;
            default:
                return;
        }

        // Show full expression
        displayExpression.textContent = `${formatDisplay(previousValue)} ${operator} ${formatDisplay(currentValue)} =`;

        // Handle floating point precision
        result = parseFloat(result.toPrecision(12));

        currentValue = String(result);
        lastResult = result;
        previousValue = '';
        operator = null;
        shouldResetDisplay = true;

        // Remove active state from operators
        document.querySelectorAll('.btn-accent').forEach(b => b.classList.remove('active'));

        updateDisplay();
    }

    function clearAll() {
        currentValue = '0';
        previousValue = '';
        operator = null;
        shouldResetDisplay = false;
        lastResult = null;

        document.querySelectorAll('.btn-accent').forEach(b => b.classList.remove('active'));

        updateDisplay();
        updateExpression();
    }

    function toggleSign() {
        if (currentValue === '0' || currentValue === 'Error') return;

        if (currentValue.startsWith('-')) {
            currentValue = currentValue.slice(1);
        } else {
            currentValue = '-' + currentValue;
        }
        updateDisplay();
    }

    function percentage() {
        if (currentValue === 'Error') return;
        const num = parseFloat(currentValue);
        currentValue = String(parseFloat((num / 100).toPrecision(12)));
        updateDisplay();
    }

    // === Ripple Effect ===
    function createRipple(event, button) {
        const ripple = document.createElement('span');
        ripple.classList.add('ripple');

        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = `${size}px`;
        ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${event.clientY - rect.top - size / 2}px`;

        button.appendChild(ripple);

        ripple.addEventListener('animationend', () => ripple.remove());
    }

    // === Event Handlers ===
    buttonsGrid.addEventListener('click', (e) => {
        const button = e.target.closest('.btn');
        if (!button) return;

        createRipple(e, button);

        const action = button.dataset.action;
        const value = button.dataset.value;

        switch (action) {
            case 'number':
                inputNumber(value);
                break;
            case 'decimal':
                inputDecimal();
                break;
            case 'operator':
                inputOperator(value);
                break;
            case 'equals':
                calculate();
                break;
            case 'clear':
                clearAll();
                break;
            case 'toggle':
                toggleSign();
                break;
            case 'percent':
                percentage();
                break;
        }
    });

    // === Keyboard Support ===
    document.addEventListener('keydown', (e) => {
        const key = e.key;

        if (key >= '0' && key <= '9') {
            e.preventDefault();
            highlightButton(`btn-${key}`);
            inputNumber(key);
        } else if (key === '.') {
            e.preventDefault();
            highlightButton('btn-decimal');
            inputDecimal();
        } else if (key === '+') {
            e.preventDefault();
            highlightButton('btn-add');
            inputOperator('+');
        } else if (key === '-') {
            e.preventDefault();
            highlightButton('btn-subtract');
            inputOperator('−');
        } else if (key === '*') {
            e.preventDefault();
            highlightButton('btn-multiply');
            inputOperator('×');
        } else if (key === '/') {
            e.preventDefault();
            highlightButton('btn-divide');
            inputOperator('÷');
        } else if (key === 'Enter' || key === '=') {
            e.preventDefault();
            highlightButton('btn-equals');
            calculate();
        } else if (key === 'Escape' || key === 'Delete') {
            e.preventDefault();
            highlightButton('btn-clear');
            clearAll();
        } else if (key === 'Backspace') {
            e.preventDefault();
            if (currentValue !== 'Error' && !shouldResetDisplay) {
                if (currentValue.length > 1) {
                    currentValue = currentValue.slice(0, -1);
                } else {
                    currentValue = '0';
                }
                updateDisplay();
            }
        } else if (key === '%') {
            e.preventDefault();
            highlightButton('btn-percent');
            percentage();
        }
    });

    function highlightButton(id) {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.style.transform = 'scale(0.94)';
        setTimeout(() => {
            btn.style.transform = '';
        }, 120);
    }

    // === Initial Render ===
    updateDisplay();
})();
