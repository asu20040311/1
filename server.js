const express = require('express'); 
const mongoose = require('mongoose'); 
const cors = require('cors'); 


const app = express(); 
const port = 3000; 


// 连接到 MongoDB 
mongoose.connect('mongodb://127.0.0.1:27017/garbage-classification', { 
  serverSelectionTimeoutMS: 5000, 
  connectTimeoutMS: 10000 
}).then(() => { 
  console.log('MongoDB 连接成功'); 
}).catch(err => { 
  console.error('MongoDB 连接失败:', err); 
}); 


// 定义模型 
const User = mongoose.model('User', { 
  username: String, 
  password: String, 
  email: String, 
  isAdmin: Boolean 
}); 


const ErrorReport = mongoose.model('ErrorReport', { 
  garbageName: String, 
  currentCategory: Number, 
  correctCategory: Number, 
  description: String, 
  username: String, 
  timestamp: { type: Date, default: Date.now }, 
  reviewed: { type: Boolean, default: false }, 
  accepted: { type: Boolean, default: false } 
}); 


const NewGarbageSubmission = mongoose.model('NewGarbageSubmission', { 
  garbageName: String, 
  category: Number, 
  tips: String, 
  imageUrl: String, 
  username: String, 
  timestamp: { type: Date, default: Date.now }, 
  reviewed: { type: Boolean, default: false }, 
  accepted: { type: Boolean, default: false } 
}); 


// 中间件 
app.use(cors()); 
app.use(express.json()); 


// 用户 API 
app.get('/api/users', async (req, res) => { 
  try { 
    const users = await User.find(); 
    console.log('获取用户列表:', users); 
    res.json(users); 
  } catch (error) { 
    console.error('获取用户列表失败:', error); 
    res.status(500).json({ error: error.message }); 
  } 
}); 


// 登录 API 
app.post('/api/login', async (req, res) => { 
  try { 
    const { username, password } = req.body; 
    console.log('登录请求:', { username, password }); 
    
    const user = await User.findOne({ username }); 
    console.log('找到的用户:', user); 
    
    if (user) { 
      // 检查密码是否匹配 
      // 1. 对于所有用户，首先检查密码是否与数据库中的密码完全匹配（明文密码） 
      // 2. 对于管理员账号，额外允许使用'admin123'登录 
      if (user.password === password || (user.isAdmin && password === 'admin123')) { 
        console.log('登录成功:', user.username); 
        res.json({ success: true, user }); 
      } else { 
        console.log('登录失败: 用户名或密码错误'); 
        res.json({ success: false, message: '用户名或密码错误' }); 
      } 
    } else { 
      console.log('登录失败: 用户名或密码错误'); 
      res.json({ success: false, message: '用户名或密码错误' }); 
    } 
  } catch (error) { 
    console.error('登录失败:', error); 
    res.status(500).json({ error: error.message }); 
  } 
}); 


app.post('/api/users', async (req, res) => { 
  try { 
    const user = new User(req.body); 
    await user.save(); 
    console.log('创建用户:', user); 
    res.json(user); 
  } catch (error) { 
    console.error('创建用户失败:', error); 
    res.status(500).json({ error: error.message }); 
  } 
}); 


app.put('/api/users/:id', async (req, res) => { 
  try { 
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }); 
    console.log('更新用户:', user); 
    res.json(user); 
  } catch (error) { 
    console.error('更新用户失败:', error); 
    res.status(500).json({ error: error.message }); 
  } 
}); 


app.delete('/api/users/:id', async (req, res) => { 
  try { 
    await User.findByIdAndDelete(req.params.id); 
    console.log('删除用户:', req.params.id); 
    res.json({ message: 'User deleted' }); 
  } catch (error) { 
    console.error('删除用户失败:', error); 
    res.status(500).json({ error: error.message }); 
  } 
}); 


// 错误报告 API 
app.get('/api/error-reports', async (req, res) => { 
  try { 
    const reports = await ErrorReport.find(); 
    res.json(reports); 
  } catch (error) { 
    res.status(500).json({ error: error.message }); 
  } 
}); 


app.post('/api/error-reports', async (req, res) => { 
  try { 
    const report = new ErrorReport(req.body); 
    await report.save(); 
    res.json(report); 
  } catch (error) { 
    res.status(500).json({ error: error.message }); 
  } 
}); 


app.put('/api/error-reports/:id', async (req, res) => { 
  try { 
    const report = await ErrorReport.findByIdAndUpdate(req.params.id, req.body, { new: true }); 
    
    // 如果错误报告被接受，更新相应的垃圾分类
    if (req.body.accepted === true) {
      // 尝试更新已接受的新垃圾提交
      try {
        const updatedSubmission = await NewGarbageSubmission.findOneAndUpdate(
          { 
            garbageName: report.garbageName, 
            reviewed: true, 
            accepted: true 
          },
          { category: report.correctCategory },
          { new: true }
        );
        
        if (updatedSubmission) {
          console.log('已更新垃圾分类:', updatedSubmission);
        }
      } catch (submissionError) {
        console.error('更新垃圾分类失败:', submissionError);
      }
    }
    
    res.json(report); 
  } catch (error) { 
    res.status(500).json({ error: error.message }); 
  } 
}); 


// 新垃圾提交 API 
app.get('/api/submissions', async (req, res) => { 
  try { 
    const submissions = await NewGarbageSubmission.find(); 
    res.json(submissions); 
  } catch (error) { 
    res.status(500).json({ error: error.message }); 
  } 
}); 


app.get('/api/submissions/:id', async (req, res) => { 
  try { 
    const submission = await NewGarbageSubmission.findById(req.params.id); 
    res.json(submission); 
  } catch (error) { 
    res.status(500).json({ error: error.message }); 
  } 
}); 


app.post('/api/submissions', async (req, res) => { 
  try { 
    const submission = new NewGarbageSubmission(req.body); 
    await submission.save(); 
    res.json(submission); 
  } catch (error) { 
    res.status(500).json({ error: error.message }); 
  } 
}); 


app.put('/api/submissions/:id', async (req, res) => { 
  try { 
    const submission = await NewGarbageSubmission.findByIdAndUpdate(req.params.id, req.body, { new: true }); 
    res.json(submission); 
  } catch (error) { 
    res.status(500).json({ error: error.message }); 
  } 
}); 


app.delete('/api/submissions/:id', async (req, res) => { 
  try { 
    await NewGarbageSubmission.findByIdAndDelete(req.params.id); 
    res.json({ message: 'Submission deleted successfully' }); 
  } catch (error) { 
    res.status(500).json({ error: error.message }); 
  } 
}); 


// 初始化默认管理员账号和测试数据
async function initializeDefaultAdmin() {
  try {
    // 检查是否已有管理员账号
    const adminCount = await User.countDocuments({ isAdmin: true });
    console.log('管理员账号数量:', adminCount);
    if (adminCount === 0) {
      // 创建默认管理员账号
      const defaultAdmin = new User({
        username: 'admin',
        password: 'admin123',
        email: 'admin@example.com',
        isAdmin: true
      });
      await defaultAdmin.save();
      console.log('默认管理员账号已创建: username=admin, password=admin123');
    } else {
      // 打印现有管理员账号
      const admins = await User.find({ isAdmin: true });
      console.log('现有管理员账号:', admins);
    }
    
    // 创建测试用的管理员垃圾提交（未接受）
    const testSubmissionCount = await NewGarbageSubmission.countDocuments({ garbageName: '测试垃圾', username: 'admin' });
    if (testSubmissionCount === 0) {
      const testSubmission = new NewGarbageSubmission({
        garbageName: '测试垃圾',
        category: 1,
        tips: '测试提示',
        username: 'admin',
        reviewed: false,
        accepted: false
      });
      await testSubmission.save();
      console.log('测试管理员垃圾提交已创建');
    }
    
    // 创建测试用的已接受垃圾提交
    const acceptedSubmissionCount = await NewGarbageSubmission.countDocuments({ garbageName: '已接受的测试垃圾', username: 'admin' });
    if (acceptedSubmissionCount === 0) {
      const acceptedSubmission = new NewGarbageSubmission({
        garbageName: '已接受的测试垃圾',
        category: 1,
        tips: '已接受的测试提示',
        username: 'admin',
        reviewed: true,
        accepted: true
      });
      await acceptedSubmission.save();
      console.log('测试已接受垃圾提交已创建');
    }
  } catch (error) {
    console.error('初始化默认管理员账号失败:', error);
  }
} 


// 垃圾分类数据 API
app.get('/api/garbage-data', async (req, res) => {
  try {
    // 导入垃圾数据
    const garbageData = require('./data/garbage_data.js');
    res.json(garbageData);
  } catch (error) {
    console.error('获取垃圾数据失败:', error);
    res.status(500).json({ error: error.message });
  }
});

// 检查垃圾是否存在 API
app.get('/api/check-garbage', async (req, res) => {
  try {
    const garbageName = req.query.name || '';
    
    // 检查本地垃圾数据
    let existsInLocal = false;
    try {
      const garbageData = require('./data/garbage_data.js');
      if (garbageData && garbageData.searchData) {
        const existingGarbage = garbageData.searchData.find(item => item.name === garbageName);
        if (existingGarbage) {
          existsInLocal = true;
        }
      }
    } catch (loadError) {
      console.error('加载垃圾数据失败:', loadError);
    }
    
    // 检查服务器端是否已存在该垃圾（无论状态如何）
    let existsInDB = false;
    try {
      const existingSubmission = await NewGarbageSubmission.findOne({ garbageName: garbageName });
      if (existingSubmission) {
        existsInDB = true;
      }
    } catch (dbError) {
      console.error('查询数据库失败:', dbError);
    }
    
    res.json({ exists: existsInLocal || existsInDB });
  } catch (error) {
    console.error('检查垃圾是否存在失败:', error);
    res.status(500).json({ error: error.message });
  }
});

// 搜索垃圾 API
app.get('/api/search', async (req, res) => {
  try {
    const keyword = req.query.keyword || '';
    console.log('搜索关键词:', keyword);
    
    // 初始化结果数组
    const results = [];
    const seenNames = new Set();
    
    // 尝试加载本地垃圾数据
    try {
      console.log('尝试加载垃圾数据文件...');
      const garbageData = require('./data/garbage_data.js');
      console.log('成功加载垃圾数据文件');
      
      // 搜索 searchData
      if (garbageData && garbageData.searchData) {
        console.log('搜索 searchData，类型:', typeof garbageData.searchData);
        if (Array.isArray(garbageData.searchData)) {
          console.log('搜索 searchData，共', garbageData.searchData.length, '条数据');
          garbageData.searchData.forEach(item => {
            if (item && item.name) {
              const itemName = item.name.toLowerCase();
              if (itemName.includes(keyword.toLowerCase())) {
                results.push(item);
                seenNames.add(item.name);
              }
            }
          });
        } else {
          console.error('searchData 不是数组:', garbageData.searchData);
        }
      } else {
        console.error('garbageData 或 searchData 不存在');
      }
      
      // 搜索分类中的物品和例子
      if (garbageData && garbageData.categories) {
        console.log('搜索分类，类型:', typeof garbageData.categories);
        if (Array.isArray(garbageData.categories)) {
          console.log('搜索分类，共', garbageData.categories.length, '个分类');
          garbageData.categories.forEach(category => {
            if (category && category.items) {
              console.log('分类', category.name, '的 items 类型:', typeof category.items);
              if (Array.isArray(category.items)) {
                category.items.forEach(item => {
                  // 搜索物品名称
                  if (item && item.name) {
                    const itemName = item.name.toLowerCase();
                    if (itemName.includes(keyword.toLowerCase()) && !seenNames.has(item.name)) {
                      results.push({
                        name: item.name,
                        category: category.id,
                        tips: ''
                      });
                      seenNames.add(item.name);
                    }
                  }
                  
                  // 搜索例子
                  if (item && item.examples) {
                    console.log('物品', item.name, '的 examples 类型:', typeof item.examples);
                    if (Array.isArray(item.examples)) {
                      item.examples.forEach(example => {
                        if (example) {
                          const exampleName = example.toLowerCase();
                          if (exampleName.includes(keyword.toLowerCase()) && !seenNames.has(example)) {
                            results.push({
                              name: example,
                              category: category.id,
                              tips: ''
                            });
                            seenNames.add(example);
                          }
                        }
                      });
                    } else {
                      console.error('examples 不是数组:', item.examples);
                    }
                  }
                });
              } else {
                console.error('items 不是数组:', category.items);
              }
            }
          });
        } else {
          console.error('categories 不是数组:', garbageData.categories);
        }
      } else {
        console.error('garbageData 或 categories 不存在');
      }
    } catch (loadError) {
      console.error('加载垃圾数据失败:', loadError);
      console.error('错误堆栈:', loadError.stack);
    }
    
    // 搜索已接受的新垃圾提交
    try {
      console.log('尝试查询已接受的新垃圾提交...');
      const acceptedSubmissions = await NewGarbageSubmission.find({ reviewed: true, accepted: true });
      console.log('搜索已接受的新垃圾提交，类型:', typeof acceptedSubmissions);
      if (acceptedSubmissions) {
        if (Array.isArray(acceptedSubmissions)) {
          console.log('搜索已接受的新垃圾提交，共', acceptedSubmissions.length, '条数据');
          acceptedSubmissions.forEach(submission => {
            if (submission && submission.garbageName) {
              const submissionName = submission.garbageName.toLowerCase();
              if (submissionName.includes(keyword.toLowerCase()) && !seenNames.has(submission.garbageName)) {
                results.push({
                  name: submission.garbageName,
                  category: submission.category,
                  tips: submission.tips || ''
                });
                seenNames.add(submission.garbageName);
              }
            }
          });
        } else {
          console.error('acceptedSubmissions 不是数组:', acceptedSubmissions);
        }
      } else {
        console.error('acceptedSubmissions 不存在');
      }
    } catch (dbError) {
      console.error('查询数据库失败:', dbError);
      console.error('错误堆栈:', dbError.stack);
    }
    
    console.log('搜索结果数量:', results.length);
    res.json(results);
  } catch (error) {
    console.error('搜索垃圾失败:', error);
    console.error('错误堆栈:', error.stack);
    res.status(500).json({ error: error.message });
  }
});

// 删除垃圾搜索结果 API
app.delete('/api/garbage/:name', async (req, res) => {
  try {
    const garbageName = req.params.name;
    
    // 搜索已接受的新垃圾提交并删除
    try {
      const deletedSubmission = await NewGarbageSubmission.findOneAndDelete({
        garbageName: garbageName,
        reviewed: true,
        accepted: true
      });
      
      if (deletedSubmission) {
        res.json({ message: '垃圾数据已删除', deleted: true });
      } else {
        res.json({ message: '未找到垃圾数据', deleted: false });
      }
    } catch (dbError) {
      console.error('删除垃圾数据失败:', dbError);
      res.status(500).json({ error: dbError.message });
    }
  } catch (error) {
    console.error('删除垃圾搜索结果失败:', error);
    res.status(500).json({ error: error.message });
  }
});

// 启动服务器
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
  // 初始化默认管理员账号
  initializeDefaultAdmin();
});