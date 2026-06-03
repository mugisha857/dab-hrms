const Employee = require('../models/Employee');
const User = require('../models/User');

const getEmployees = async (req, res) => {
  try {
    const { search, status, department, position } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { telephone: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) query.status = status;
    if (department) query.department = department;
    if (position) query.position = position;

    const employees = await Employee.find(query)
      .populate('department', 'name')
      .populate('position', 'name qualifications')
      .sort({ createdAt: -1 });

    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('department', 'name')
      .populate('position', 'name qualifications');
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createEmployee = async (req, res) => {
  try {
    const { firstName, lastName, gender, dateOfBirth, email, telephone, address, hireDate, status, department, position } = req.body;

    const required = { firstName, lastName, gender, dateOfBirth, email, telephone, address, hireDate, department, position };
    for (const [key, val] of Object.entries(required)) {
      if (!val) return res.status(400).json({ message: `${key} is required` });
    }

    const emailExists = await Employee.findOne({ email: email.toLowerCase() });
    if (emailExists) return res.status(400).json({ message: 'Email already registered' });

    const employee = await Employee.create({
      firstName, lastName, gender, dateOfBirth, email, telephone, address, hireDate,
      status: status || 'Active', department, position,
    });

    const populated = await Employee.findById(employee._id)
      .populate('department', 'name')
      .populate('position', 'name qualifications');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateEmployee = async (req, res) => {
  try {
    const { email } = req.body;
    if (email) {
      const emailExists = await Employee.findOne({ email: email.toLowerCase(), _id: { $ne: req.params.id } });
      if (emailExists) return res.status(400).json({ message: 'Email already registered to another employee' });
    }

    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    }).populate('department', 'name').populate('position', 'name qualifications');

    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteEmployee = async (req, res) => {
  try {
    const userLinked = await User.findOne({ employee: req.params.id });
    if (userLinked) {
      await User.findByIdAndDelete(userLinked._id);
    }

    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const [totalEmployees, totalDepartments, totalPositions, onLeave, onMission] = await Promise.all([
      Employee.countDocuments(),
      require('../models/Department').countDocuments(),
      require('../models/Position').countDocuments(),
      Employee.countDocuments({ status: 'On Leave' }),
      Employee.countDocuments({ status: 'On Mission' }),
    ]);

    const statusBreakdown = await Employee.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const departmentBreakdown = await Employee.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
      { $unwind: '$dept' },
      { $project: { name: '$dept.name', count: 1, _id: 0 } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      totalEmployees,
      totalDepartments,
      totalPositions,
      onLeave,
      onMission,
      statusBreakdown,
      departmentBreakdown,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLeaveReport = async (req, res) => {
  try {
    const report = await Employee.aggregate([
      { $match: { status: 'On Leave' } },
      {
        $lookup: {
          from: 'departments', localField: 'department', foreignField: '_id', as: 'dept',
        },
      },
      { $unwind: '$dept' },
      {
        $lookup: {
          from: 'positions', localField: 'position', foreignField: '_id', as: 'pos',
        },
      },
      { $unwind: '$pos' },
      {
        $group: {
          _id: '$dept._id',
          departmentName: { $first: '$dept.name' },
          count: { $sum: 1 },
          employees: {
            $push: {
              _id: '$_id',
              firstName: '$firstName',
              lastName: '$lastName',
              email: '$email',
              telephone: '$telephone',
              position: '$pos.name',
              hireDate: '$hireDate',
            },
          },
        },
      },
      { $sort: { departmentName: 1 } },
    ]);

    const totalOnLeave = report.reduce((sum, dept) => sum + dept.count, 0);
    res.json({ totalOnLeave, departments: report });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee,
  getDashboardStats, getLeaveReport,
};
