'use client'

import { useCallback, useEffect, useState } from 'react'
import styles from './Calculator.module.css'

type Operator = '+' | '-' | '×' | '÷'

function formatDisplay(value: string): string {
  if (value === 'Error') return value
  const num = parseFloat(value)
  if (Number.isNaN(num)) return '0'
  if (Math.abs(num) >= 1e12) return num.toExponential(4)
  const parts = value.split('.')
  if (parts[1] && parts[1].length > 8) {
    return num.toPrecision(10).replace(/\.?0+$/, '')
  }
  return value
}

export default function Calculator() {
  const [display, setDisplay] = useState('0')
  const [previousValue, setPreviousValue] = useState<number | null>(null)
  const [operator, setOperator] = useState<Operator | null>(null)
  const [waitingForOperand, setWaitingForOperand] = useState(false)
  const [expression, setExpression] = useState('')

  const reset = useCallback(() => {
    setDisplay('0')
    setPreviousValue(null)
    setOperator(null)
    setWaitingForOperand(false)
    setExpression('')
  }, [])

  const inputDigit = useCallback(
    (digit: string) => {
      if (display === 'Error') {
        reset()
        setDisplay(digit)
        return
      }

      setDisplay((prev) => {
        if (waitingForOperand) {
          setWaitingForOperand(false)
          return digit
        }
        if (prev === '0' && digit !== '.') return digit
        if (digit === '.' && prev.includes('.')) return prev
        return prev + digit
      })
    },
    [display, waitingForOperand, reset]
  )

  const inputOperator = useCallback(
    (nextOperator: Operator) => {
      if (display === 'Error') return

      const inputValue = parseFloat(display)

      if (previousValue === null) {
        setPreviousValue(inputValue)
        setExpression(`${formatDisplay(display)} ${nextOperator}`)
      } else if (operator) {
        const result = calculate(previousValue, inputValue, operator)
        if (result === null) {
          setDisplay('Error')
          setPreviousValue(null)
          setOperator(null)
          setExpression('')
          return
        }
        const formatted = String(result)
        setDisplay(formatted)
        setPreviousValue(result)
        setExpression(`${formatDisplay(formatted)} ${nextOperator}`)
      }

      setWaitingForOperand(true)
      setOperator(nextOperator)
    },
    [display, previousValue, operator]
  )

  const calculate = (a: number, b: number, op: Operator): number | null => {
    switch (op) {
      case '+':
        return a + b
      case '-':
        return a - b
      case '×':
        return a * b
      case '÷':
        return b === 0 ? null : a / b
    }
  }

  const performCalculation = useCallback(() => {
    if (operator === null || previousValue === null || display === 'Error') return

    const inputValue = parseFloat(display)
    const result = calculate(previousValue, inputValue, operator)

    if (result === null) {
      setDisplay('Error')
      setPreviousValue(null)
      setOperator(null)
      setExpression('')
      return
    }

    setExpression(`${formatDisplay(String(previousValue))} ${operator} ${formatDisplay(display)} =`)
    setDisplay(String(result))
    setPreviousValue(null)
    setOperator(null)
    setWaitingForOperand(true)
  }, [display, operator, previousValue])

  const toggleSign = useCallback(() => {
    if (display === 'Error' || display === '0') return
    setDisplay((prev) => (prev.startsWith('-') ? prev.slice(1) : `-${prev}`))
  }, [display])

  const inputPercent = useCallback(() => {
    if (display === 'Error') return
    const value = parseFloat(display) / 100
    setDisplay(String(value))
  }, [display])

  const backspace = useCallback(() => {
    if (display === 'Error' || waitingForOperand) return
    setDisplay((prev) => (prev.length <= 1 || (prev.length === 2 && prev.startsWith('-')) ? '0' : prev.slice(0, -1)))
  }, [display, waitingForOperand])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') inputDigit(e.key)
      else if (e.key === '.') inputDigit('.')
      else if (e.key === '+') inputOperator('+')
      else if (e.key === '-') inputOperator('-')
      else if (e.key === '*') inputOperator('×')
      else if (e.key === '/') {
        e.preventDefault()
        inputOperator('÷')
      } else if (e.key === 'Enter' || e.key === '=') performCalculation()
      else if (e.key === 'Escape') reset()
      else if (e.key === 'Backspace') backspace()
      else if (e.key === '%') inputPercent()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [inputDigit, inputOperator, performCalculation, reset, backspace, inputPercent])

  const buttons: { label: string; type: 'digit' | 'operator' | 'function' | 'equals'; wide?: boolean; action: () => void }[] = [
    { label: 'AC', type: 'function', action: reset },
    { label: '±', type: 'function', action: toggleSign },
    { label: '%', type: 'function', action: inputPercent },
    { label: '÷', type: 'operator', action: () => inputOperator('÷') },
    { label: '7', type: 'digit', action: () => inputDigit('7') },
    { label: '8', type: 'digit', action: () => inputDigit('8') },
    { label: '9', type: 'digit', action: () => inputDigit('9') },
    { label: '×', type: 'operator', action: () => inputOperator('×') },
    { label: '4', type: 'digit', action: () => inputDigit('4') },
    { label: '5', type: 'digit', action: () => inputDigit('5') },
    { label: '6', type: 'digit', action: () => inputDigit('6') },
    { label: '−', type: 'operator', action: () => inputOperator('-') },
    { label: '1', type: 'digit', action: () => inputDigit('1') },
    { label: '2', type: 'digit', action: () => inputDigit('2') },
    { label: '3', type: 'digit', action: () => inputDigit('3') },
    { label: '+', type: 'operator', action: () => inputOperator('+') },
    { label: '0', type: 'digit', wide: true, action: () => inputDigit('0') },
    { label: '.', type: 'digit', action: () => inputDigit('.') },
    { label: '=', type: 'equals', action: performCalculation },
  ]

  return (
    <div className={styles.wrapper}>
      <div className={styles.calculator}>
        <div className={styles.display}>
          <div className={styles.expression} aria-live="polite">
            {expression}
          </div>
          <div className={styles.result} aria-live="polite" aria-label={`Display: ${display}`}>
            {formatDisplay(display)}
          </div>
        </div>

        <div className={styles.keypad}>
          {buttons.map((btn) => (
            <button
              key={btn.label}
              type="button"
              className={`${styles.button} ${styles[btn.type]} ${btn.wide ? styles.wide : ''}`}
              onClick={btn.action}
              aria-label={btn.label === '−' ? 'minus' : btn.label}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <p className={styles.hint}>Keyboard supported — numbers, operators, Enter, Escape, Backspace</p>
    </div>
  )
}
