"use strict";
// interface 
Object.defineProperty(exports, "__esModule", { value: true });
let user;
// unknown   => yeha ham unknown isliye rakhet hai kabhi kabhi hamko ye nahi pata kya anae wala hai data me tab ye rakhte hai 
let data = JSON.parse('{"status":"ok"}');
if (typeof data == "object" && data !== null && "status" in data)
    data.status;
//  const 
let waterDrink = {
    _id: "1",
    name: "pile"
}; // yeha per const ki wajh se isske andar ke koi bhi value changes nahi hogi 
//  Enum  => sets of constant 
var Role;
(function (Role) {
    Role["Admin"] = "admin";
    Role["Manager"] = "manager";
    Role["Employe"] = "employ";
})(Role || (Role = {}));
Role.Admin;
//   generics 
function getFirstElemnt(arr) {
    return arr[0];
}
let firstName = getFirstElemnt(["krishna", "vishal"]);
//# sourceMappingURL=03_index.js.map