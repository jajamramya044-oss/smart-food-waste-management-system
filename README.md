<<<<<<< HEAD
# FoodRescue - Smart Food Waste Management System

React + Vite + React Router + LocalStorage. No backend.

## Run
    npm install
    npm run dev
Open the address shown in the terminal (usually http://localhost:5173).

## Demo accounts (password: 1234)
| Role | Email |
|---|---|
| Admin | admin@demo.com |
| Restaurant | restaurant@demo.com |
| NGO | ngo@demo.com |
| Volunteer | volunteer@demo.com, volunteer2@demo.com |
| Beneficiary | beneficiary@demo.com |

Admin accounts cannot self-register. The admin creates other admins from User Management.

## Main workflow
1. Restaurant adds a donation (status: waiting for admin approval)
2. Admin approves it (Food Donations -> Approve)
3. NGO sees it and sends a request
4. Restaurant accepts and assigns a volunteer
5. Volunteer marks Food Collected, then Delivered
6. NGO adds the delivery to its inventory
7. Beneficiary requests food from NGO inventory, NGO approves (stock goes down)

## Folder structure
    src/
      components/  Navbar, Sidebar, UserManager (admin), DonationManager (admin)
      pages/       Home, Login, Register, and one dashboard per role
      utils/       storage.js (all LocalStorage code), recommendations.js (rules)

## Reset demo data
Open the browser console and run: localStorage.clear(); location.reload()
=======
# smart-food-waste-management-system
>>>>>>> 3e4bf89c5649be907512e03eccfd5b887777d2c5
