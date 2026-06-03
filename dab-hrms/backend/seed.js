require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Department = require('./models/Department');
const Position = require('./models/Position');
const Employee = require('./models/Employee');
const User = require('./models/User');

const seed = async () => {
  await connectDB();

  await Department.deleteMany();
  await Position.deleteMany();
  await Employee.deleteMany();
  await User.deleteMany();

  console.log('Cleared existing data...');

  const departments = await Department.insertMany([
    { name: 'Sales & Marketing' },
    { name: 'Operations & Logistics' },
    { name: 'Finance & Accounting' },
    { name: 'Human Resources' },
    { name: 'Procurement & Supply' },
    { name: 'Information Technology' },
  ]);

  const positions = await Position.insertMany([
    { name: 'General Manager', qualifications: 'MBA or equivalent, 10+ years experience in management' },
    { name: 'Sales Manager', qualifications: 'Bachelor\'s in Business or Marketing, 5+ years sales experience' },
    { name: 'Sales Representative', qualifications: 'Diploma or Bachelor\'s in Commerce, 2+ years experience' },
    { name: 'Accountant', qualifications: 'Bachelor\'s in Accounting or Finance, CPA preferred' },
    { name: 'HR Officer', qualifications: 'Bachelor\'s in Human Resources Management' },
    { name: 'Procurement Officer', qualifications: 'Bachelor\'s in Supply Chain Management or Business' },
    { name: 'IT Support Specialist', qualifications: 'Bachelor\'s in Computer Science or IT, CISCO/CompTIA certified' },
    { name: 'Warehouse Supervisor', qualifications: 'Diploma in Logistics, 3+ years warehouse experience' },
    { name: 'Driver', qualifications: 'Valid driving license (Category B & C), 2+ years experience' },
    { name: 'Customer Service Officer', qualifications: 'Diploma in Business Administration, excellent communication skills' },
  ]);

  const [sales, ops, finance, hr, procurement, it] = departments;
  const [gm, salesMgr, salesRep, accountant, hrOfficer, procOfficer, itSpec, whSupervisor, driver, cso] = positions;

  const employees = await Employee.insertMany([
    {
      firstName: 'Jean', lastName: 'Baptiste', gender: 'Male',
      dateOfBirth: new Date('1980-03-15'), email: 'jean.baptiste@dabenterprise.rw',
      telephone: '+250788100001', address: 'KG 5 Ave, Kigali', hireDate: new Date('2015-01-10'),
      status: 'Active', department: sales._id, position: gm._id,
    },
    {
      firstName: 'Marie', lastName: 'Uwimana', gender: 'Female',
      dateOfBirth: new Date('1988-07-22'), email: 'marie.uwimana@dabenterprise.rw',
      telephone: '+250788100002', address: 'KN 3 St, Kigali', hireDate: new Date('2017-03-01'),
      status: 'Active', department: hr._id, position: hrOfficer._id,
    },
    {
      firstName: 'Emmanuel', lastName: 'Nkurunziza', gender: 'Male',
      dateOfBirth: new Date('1990-11-05'), email: 'emmanuel.n@dabenterprise.rw',
      telephone: '+250788100003', address: 'KK 15 Rd, Kigali', hireDate: new Date('2018-06-15'),
      status: 'Active', department: finance._id, position: accountant._id,
    },
    {
      firstName: 'Claudine', lastName: 'Mukamazimpaka', gender: 'Female',
      dateOfBirth: new Date('1992-02-18'), email: 'claudine.m@dabenterprise.rw',
      telephone: '+250788100004', address: 'KG 7 Ave, Kigali', hireDate: new Date('2019-09-01'),
      status: 'On Leave', department: sales._id, position: salesRep._id,
    },
    {
      firstName: 'Patrick', lastName: 'Habimana', gender: 'Male',
      dateOfBirth: new Date('1985-05-30'), email: 'patrick.h@dabenterprise.rw',
      telephone: '+250788100005', address: 'KN 12 Ave, Kigali', hireDate: new Date('2016-04-20'),
      status: 'On Mission', department: procurement._id, position: procOfficer._id,
    },
    {
      firstName: 'Aline', lastName: 'Ingabire', gender: 'Female',
      dateOfBirth: new Date('1993-08-12'), email: 'aline.i@dabenterprise.rw',
      telephone: '+250788100006', address: 'KG 11 St, Kigali', hireDate: new Date('2020-02-01'),
      status: 'Active', department: it._id, position: itSpec._id,
    },
    {
      firstName: 'Samuel', lastName: 'Ndayishimiye', gender: 'Male',
      dateOfBirth: new Date('1987-12-01'), email: 'samuel.n@dabenterprise.rw',
      telephone: '+250788100007', address: 'KK 8 Ave, Kigali', hireDate: new Date('2017-07-10'),
      status: 'On Leave', department: ops._id, position: whSupervisor._id,
    },
    {
      firstName: 'Vestine', lastName: 'Mukamana', gender: 'Female',
      dateOfBirth: new Date('1995-04-25'), email: 'vestine.m@dabenterprise.rw',
      telephone: '+250788100008', address: 'KN 6 Rd, Kigali', hireDate: new Date('2021-01-15'),
      status: 'Active', department: sales._id, position: cso._id,
    },
    {
      firstName: 'Eric', lastName: 'Tuyishimire', gender: 'Male',
      dateOfBirth: new Date('1989-09-08'), email: 'eric.t@dabenterprise.rw',
      telephone: '+250788100009', address: 'KG 22 Ave, Kigali', hireDate: new Date('2016-11-01'),
      status: 'Active', department: sales._id, position: salesMgr._id,
    },
    {
      firstName: 'Diane', lastName: 'Umubyeyi', gender: 'Female',
      dateOfBirth: new Date('1991-06-14'), email: 'diane.u@dabenterprise.rw',
      telephone: '+250788100010', address: 'KN 18 St, Kigali', hireDate: new Date('2018-08-01'),
      status: 'On Leave', department: finance._id, position: accountant._id,
    },
  ]);

  const adminEmployee = employees[0];
  const hrEmployee = employees[1];

  await User.create([
    { username: 'admin', password: 'admin123', role: 'admin', employee: adminEmployee._id },
    { username: 'marie.hr', password: 'hr1234', role: 'user', employee: hrEmployee._id },
  ]);

  console.log('✅ Seed data inserted successfully!');
  console.log('👤 Admin login: username=admin, password=admin123');
  console.log('👤 HR login: username=marie.hr, password=hr1234');
  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
