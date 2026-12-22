const test = require('node:test');
const assert = require('node:assert/strict');
const Calculator = require('../calculator.js');

const type = (keys, start = '0') => [...keys].reduce(Calculator.append, start);
const answer = (expression) => Calculator.formatNumber(Calculator.evaluate(expression).value);

test('does multiplication and division before addition and subtraction', () => {
    assert.equal(answer('2+3*4'), '14');
    assert.equal(answer('10-8/4'), '8');
    assert.equal(answer('8/4/2'), '1');
    assert.equal(answer('10-3-2'), '5');
});

test('handles negative numbers', () => {
    assert.equal(answer('-5+2'), '-3');
    assert.equal(answer('5*-3'), '-15');
});

test('hides floating point noise', () => {
    assert.equal(answer('0.1+0.2'), '0.3');
    assert.equal(answer('0.3-0.1'), '0.2');
});

test('allows a decimal point in each number', () => {
    assert.equal(type('1.5+2.5'), '1.5+2.5');
    assert.equal(answer('1.5+2.5'), '4');
    assert.equal(type('1.2.3'), '1.23');
    assert.equal(type('5+.5'), '5+0.5');
});

test('reports dividing by zero', () => {
    assert.equal(Calculator.evaluate('5/0').error, "Can't divide by 0");
    assert.equal(Calculator.evaluate('0/0').error, "Can't divide by 0");
    assert.equal(Calculator.evaluate('1/5/0').error, "Can't divide by 0");
});

test('never runs text as code', () => {
    for (const text of ['alert(1)', '(1)', '1;2', '2**3', '', '5+', '1 2']) {
        assert.ok(Calculator.evaluate(text).error, text);
    }
});

test('a second operator replaces the first', () => {
    assert.equal(type('5+*'), '5*');
    assert.equal(type('5*-3'), '5*-3');
    assert.equal(type('5*-+'), '5+');
    assert.equal(type('-+'), '-');
    assert.equal(type('*5'), '0*5');
});

test('does not allow leading zeros', () => {
    assert.equal(type('007'), '7');
    assert.equal(type('5+007'), '5+7');
    assert.equal(type('100'), '100');
    assert.equal(type('0.05'), '0.05');
});

test('CE clears the current number and delete clears one character', () => {
    assert.equal(Calculator.clearEntry('12+345'), '12+');
    assert.equal(Calculator.clearEntry('345'), '0');
    assert.equal(Calculator.clearEntry('12+'), '12');
    assert.equal(Calculator.deleteLast('12+345'), '12+34');
    assert.equal(Calculator.deleteLast('7'), '0');
    assert.equal(Calculator.deleteLast('1e-7'), '1');
});

test('the live answer ignores an unfinished operator', () => {
    assert.equal(Calculator.preview('5+'), '5');
    assert.equal(Calculator.preview('5*-'), '5');
    assert.equal(Calculator.preview('-'), '0');
});

test('very large and small answers can be used again', () => {
    const large = answer('999999999*999999999');
    assert.equal(large, '1e+18');
    assert.equal(answer(large + '+1'), '1e+18');
    const small = answer('1/10000000');
    assert.equal(small, '1e-7');
    assert.equal(answer(type('*2', small)), '2e-7');
    assert.equal(Calculator.clearEntry('5+1e-7'), '5+');
});

test('shows proper maths symbols', () => {
    assert.equal(Calculator.toDisplay('6/2*-3'), '6÷2×−3');
    assert.equal(Calculator.toDisplay('1e-7'), '1e-7');
});
