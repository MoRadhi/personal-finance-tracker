import Chart from "chart.js/auto"

//Refrences for the selectors
const balance = document.querySelector("#balance")
const income = document.querySelector("#money-plus")
const expense = document.querySelector("#money-minus")
const list = document.querySelector("#list")
const form = document.querySelector("#form")
const formTrans = document.querySelector("#text")
const formAmnt = document.querySelector("#amount")
let myChart = null

//-- Data source / LocalStorage logic --//
let transactions = JSON.parse(localStorage.getItem("transactions")) === null ? [] : JSON.parse(localStorage.getItem("transactions"))
updateValues()


//Rendering history function
function init() {
    if (transactions === null) {
        list.innerHTML = "<li>No Recent Transactions</li>"
    }

    list.innerHTML = ""
    transactions.forEach(trans => {
        list.insertAdjacentHTML("beforeend", `<li class="${trans.amount < 0 ? "minus":"plus"}">
            Transaction: ${trans.text} <span>${trans.amount < 0 ? "-":"+"}</span> ${trans.amount}$<button class="delete-btn" data-id="${trans.id}">x</button>
            </li>`)
    })
}

//Add transaction logic
function addTransaction() {
    if (formTrans.value === "" || formAmnt.value === "") {
        return
    }
    const obj = {
        id: Date.now(),
        text: formTrans.value,
        amount: formAmnt.value
    }
    transactions.push(obj)
    init()

    formTrans.value = ""
    formAmnt.value = ""

    //Save to LocalStorage
    localStorage.setItem("transactions", JSON.stringify(transactions))
}

form.addEventListener("submit", event => {
        event.preventDefault()

        addTransaction()
        updateValues()
    })

//Updating values logic
function updateValues() {
    //Updating balance
    balance.textContent = ""
    balance.textContent = `$${transactions.reduce((total, current) => {
        return total + Number.parseInt(current.amount) //It read current.amount as a string so we should convert it
    }, 0)}`

    //Updating income
    income.textContent = ""
    income.textContent = `$${(transactions.filter(trans => Number.parseInt(trans.amount) > 0))
    .reduce((total, current) => {
        return total + Number.parseInt(current.amount)
    }, 0)}`

    //Updating expense
    expense.textContent = ""
    expense.textContent = `$${(transactions.filter(trans => Number.parseInt(trans.amount) < 0))
    .reduce((total, current) => {
        return total + Math.abs(Number.parseInt(current.amount))
    }, 0)}`

    updateChart()
} 


//Delete logic
list.addEventListener("click", event => {
    if (event.target.classList.contains("delete-btn")) {
        
        const newId = Number.parseInt(event.target.dataset.id)
        transactions = transactions.filter(trans => trans.id !== newId)
        init()
        updateValues()

        //Save to LocalStorage
        localStorage.setItem("transactions", JSON.stringify(transactions))
    }
})

//Chart function
function updateChart() {
    const ctx = document.querySelector("#myChart").getContext('2d')

    if (myChart !== null) {
        myChart.destroy()
    }
    
    let inc = (transactions.filter(trans => Number.parseInt(trans.amount) > 0))
    .reduce((total, current) => {
        return total + Number.parseInt(current.amount)
    }, 0)
    let exp = (transactions.filter(trans => Number.parseInt(trans.amount) < 0))
    .reduce((total, current) => {
        return total + Number.parseInt(current.amount)
    }, 0)

    myChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Income', 'Expense'],
            datasets: [{
                data: [inc, Math.abs(exp)],
                backgroundColor: ['#2ecc71', '#e74c3c'],
                borderWidth: 0
            }]
        },
    });
}

init()