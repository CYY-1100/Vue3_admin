<template>
  <div class="login-container">
    <el-card class="login-card">
      <div class="card-header">
        <span>XXX系统</span>
      </div>

      <el-form
        ref="loginFormRef"
        :model="loginForm"
        :rules="rules"
        label-width="0"
        size="large"
        status-icon
      >
        <!-- 用户名输入框 -->
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            placeholder="请输入用户名"
            prefix-icon="User"
            clearable
          />
        </el-form-item>

        <!-- 密码输入框 -->
        <el-form-item prop="password">
          <el-input
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="Lock"
            show-password
            @keyup.enter="handleLogin"
          />
        </el-form-item>

        <!-- 额外链接 (可选) -->
        <div class="extra-links">
          <el-link type="primary" underline="never">注册账号</el-link>
          <el-link type="primary" underline="never">忘记密码?</el-link>
        </div>

        <!-- 登录按钮 -->
        <el-form-item>
          <el-button type="primary" class="login-btn" :loading="loading" @click="handleLogin">
            {{ loading ? '登录中...' : '登 录' }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()

// 表单引用
const loginFormRef = ref(null)
const loading = ref(false)

// 表单数据
const loginForm = reactive({
  username: '',
  password: '',
})

// 验证规则
const rules = reactive({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于 6 位', trigger: 'blur' },
  ],
})

// 登录处理函数
const handleLogin = async () => {
  if (!loginFormRef.value) return

  // 校验表单
  await loginFormRef.value.validate((valid, fields) => {
    if (!valid) return false
    loading.value = true
    login()
  })
}

function login() {
  loading.value = false
  // 模拟成功
  if (loginForm.username === 'admin' && loginForm.password === '123456') {
    ElMessage.success('登录成功！')
    localStorage.setItem('token', '1234567890')
    router.push('/home')
  } else {
    ElMessage.error('用户名或密码错误')
  }
}
</script>

<style scoped>
/* 容器*/
.login-container {
  height: 100vh;
  background-color: #808ea3;
  /* 水平垂直居中 */
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 登录卡片 */
.login-card {
  width: 400px;
  padding: 20px;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.card-header {
  text-align: center;
  font-size: 20px;
  font-weight: bold;
  color: #333;
  margin-bottom: 32px;
}

/* 按钮样式 */
.login-btn {
  width: 100%;
  margin-top: 10px;
}

/* 底部链接 */
.extra-links {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
  font-size: 14px;
}
</style>
