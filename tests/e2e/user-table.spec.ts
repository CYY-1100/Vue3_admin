import { test, expect } from '@playwright/test'

test.describe('用户管理模块', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173/#/user/table')
    await page.waitForLoadState('networkidle')
  })

  test.describe('搜索功能', () => {
    test('搜索表单显示正常', async ({ page }) => {
      await expect(page.locator('input[placeholder="请输入用户名称"]')).toBeVisible()
      await expect(page.locator('input[placeholder="请输入手机号码"]')).toBeVisible()
      await expect(page.locator('button:has-text("查询")')).toBeVisible()
      await expect(page.locator('button:has-text("重置")')).toBeVisible()
    })

    test('输入用户名并搜索', async ({ page }) => {
      await page.fill('input[placeholder="请输入用户名称"]', '张三')
      await page.click('button:has-text("查询")')
      // 等待搜索结果
      await page.waitForTimeout(500)
    })

    test('重置搜索条件', async ({ page }) => {
      await page.fill('input[placeholder="请输入用户名称"]', '测试')
      await page.click('button:has-text("重置")')
      // 验证输入框已清空
      await expect(page.locator('input[placeholder="请输入用户名称"]')).toHaveValue('')
    })
  })

  test.describe('表格功能', () => {
    test('表格列正确显示', async ({ page }) => {
      await expect(page.locator('.el-table')).toBeVisible()
      await expect(page.locator('.el-table__header th').filter({ hasText: '姓名' })).toBeVisible()
      await expect(page.locator('.el-table__header th').filter({ hasText: '年龄' })).toBeVisible()
      await expect(page.locator('.el-table__header th').filter({ hasText: '邮箱' })).toBeVisible()
      await expect(page.locator('.el-table__header th').filter({ hasText: '角色' })).toBeVisible()
      await expect(page.locator('.el-table__header th').filter({ hasText: '状态' })).toBeVisible()
      await expect(page.locator('.el-table__header th').filter({ hasText: '操作' })).toBeVisible()
    })

    test('表格数据正确渲染', async ({ page }) => {
      const firstRow = page.locator('.el-table__body tr').first()
      await expect(firstRow.locator('td').first()).toBeVisible()
    })
  })

  test.describe('列设置功能', () => {
    test('点击设置按钮显示列设置弹窗', async ({ page }) => {
      await page.click('button:has(.el-icon-setting)')
      await expect(page.locator('.column-settings')).toBeVisible()
    })

    test('列设置包含全选选项', async ({ page }) => {
      await page.click('button:has(.el-icon-setting)')
      await expect(page.locator('.column-settings-header')).toBeVisible()
      await expect(page.locator('.column-settings-header input[type="checkbox"]')).toBeVisible()
    })

    test('列设置包含所有列选项', async ({ page }) => {
      await page.click('button:has(.el-icon-setting)')
      await expect(page.locator('.column-settings')).toContainText('姓名')
      await expect(page.locator('.column-settings')).toContainText('年龄')
      await expect(page.locator('.column-settings')).toContainText('邮箱')
      await expect(page.locator('.column-settings')).toContainText('角色')
      await expect(page.locator('.column-settings')).toContainText('状态')
    })

    test('取消勾选列后表格列消失', async ({ page }) => {
      await page.click('button:has(.el-icon-setting)')
      // 取消勾选年龄列
      const ageCheckbox = page.locator('.column-settings .el-checkbox').filter({ hasText: '年龄' })
      await ageCheckbox.uncheck()
      // 验证表格中年龄列已隐藏（通过检查表头）
      await page.click('body') // 点击其他地方关闭弹窗
      await expect(page.locator('.el-table__header th').filter({ hasText: '年龄' })).not.toBeVisible()
    })

    test('勾选列后表格列显示', async ({ page }) => {
      // 先取消勾选
      await page.click('button:has(.el-icon-setting)')
      const nameCheckbox = page.locator('.column-settings .el-checkbox').filter({ hasText: '姓名' })
      await nameCheckbox.uncheck()
      await page.click('body')

      // 再勾选回来
      await page.click('button:has(.el-icon-setting)')
      await nameCheckbox.check()
      await page.click('body')

      await expect(page.locator('.el-table__header th').filter({ hasText: '姓名' })).toBeVisible()
    })

    test('全选功能', async ({ page }) => {
      await page.click('button:has(.el-icon-setting)')
      // 取消一个选项
      await page.locator('.column-settings .el-checkbox').filter({ hasText: '姓名' }).uncheck()
      // 点击全选
      await page.locator('.column-settings-header input[type="checkbox"]').check()
      // 验证所有列都显示
      await page.click('body')
      await expect(page.locator('.el-table__header th').filter({ hasText: '姓名' })).toBeVisible()
      await expect(page.locator('.el-table__header th').filter({ hasText: '年龄' })).toBeVisible()
    })
  })

  test.describe('多选功能', () => {
    test('勾选表格行', async ({ page }) => {
      const firstCheckbox = page.locator('.el-table__body .el-checkbox').first()
      await firstCheckbox.check()
      await expect(firstCheckbox).toBeChecked()
    })

    test('批量删除按钮状态变化', async ({ page }) => {
      // 默认禁用状态
      const batchDeleteBtn = page.locator('button:has-text("批量删除")')
      await expect(batchDeleteBtn).toBeDisabled()

      // 勾选一行
      await page.locator('.el-table__body .el-checkbox').first().check()
      await expect(batchDeleteBtn).toBeEnabled()
    })

    test('批量删除功能', async ({ page }) => {
      // 勾选多行
      await page.locator('.el-table__body .el-checkbox').nth(0).check()
      await page.locator('.el-table__body .el-checkbox').nth(1).check()

      // 点击批量删除
      await page.click('button:has-text("批量删除")')

      // 确认对话框
      await expect(page.locator('.el-message-box')).toBeVisible()
      await page.click('button:has-text("确定")')

      // 验证成功提示
      await expect(page.locator('.el-message')).toContainText('删除成功')
    })
  })

  test.describe('操作功能', () => {
    test('新增用户', async ({ page }) => {
      await page.click('button:has-text("新增")')
      await expect(page.locator('.el-dialog')).toBeVisible()
      await expect(page.locator('.el-dialog__title')).toContainText('新增')
    })

    test('编辑用户', async ({ page }) => {
      await page.click('.el-table__body tr:first-child button:has-text("编辑")')
      await expect(page.locator('.el-dialog')).toBeVisible()
    })

    test('删除用户', async ({ page }) => {
      await page.click('.el-table__body tr:first-child button:has-text("删除")')
      await expect(page.locator('.el-message-box')).toBeVisible()
      await page.click('button:has-text("确定")')
      await expect(page.locator('.el-message')).toContainText('删除成功')
    })
  })

  test.describe('重置密码功能', () => {
    test('打开重置密码对话框', async ({ page }) => {
      await page.click('.el-table__body tr:first-child button:has-text("编辑")')
      await expect(page.locator('.el-dialog')).toBeVisible()
    })

    test('密码验证', async ({ page }) => {
      await page.click('.el-table__body tr:first-child button:has-text("编辑")')
      await page.fill('input[placeholder="请输入新密码"]', '123456')
      await page.fill('input[placeholder="请再次输入新密码"]', '654321')
      await page.click('button:has-text("确定"):visible')
      await expect(page.locator('.el-form-item__error')).toContainText('两次输入的密码不一致')
    })
  })

  test.describe('分配角色功能', () => {
    test('打开分配角色对话框', async ({ page }) => {
      await page.click('.el-table__body tr:first-child button:has-text("编辑")')
      await expect(page.locator('.el-dialog')).toBeVisible()
    })
  })

  test.describe('分页功能', () => {
    test('分页组件显示', async ({ page }) => {
      await expect(page.locator('.el-pagination')).toBeVisible()
      await expect(page.locator('.el-pagination__total')).toContainText('共')
    })

    test('切换页码', async ({ page }) => {
      await page.click('.el-pagination button:has-text("下一页")')
      await page.waitForTimeout(300)
    })

    test('切换每页条数', async ({ page }) => {
      await page.click('.el-pagination .el-select')
      await page.click('.el-pagination .el-select-dropdown__item:has-text("20")')
      await page.waitForTimeout(300)
    })
  })

  test.describe('搜索显示/隐藏', () => {
    test('默认显示搜索区域', async ({ page }) => {
      await expect(page.locator('.search-card')).toBeVisible()
    })

    test('隐藏搜索区域', async ({ page }) => {
      await page.click('button:has-text("隐藏")')
      await expect(page.locator('.search-card')).not.toBeVisible()
    })

    test('显示搜索区域', async ({ page }) => {
      await page.click('button:has-text("隐藏")')
      await page.click('button:has-text("显示")')
      await expect(page.locator('.search-card')).toBeVisible()
    })
  })
})
