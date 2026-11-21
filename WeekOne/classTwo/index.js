const employee = { name: "Peter", department: "IT" };
const { name, department } = employee;
const numbers = [10, 20, 30];
const [first, second] = numbers;
console.log(name, department);
console.log(first, second);

const original = [1, 2, 3];
const copy = [...original, 4];
const baseUser = { name: "Sam", active: true };
const updatedUser = { ...baseUser, active: false };
console.log(copy);
console.log(updatedUser);
