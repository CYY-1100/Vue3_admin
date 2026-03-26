/// <reference types="cypress" />

context('用户管理模块', () => {
  beforeEach(() => {
    cy.visit('#/user/table')
    // cy.wait('@networkidle', { timeout: 10000 }).catch(() => {})
  })

  describe('搜索功能', () => {
    it('搜索表单显示正常', () => {
      cy.get('input[placeholder="请输入用户名称"]').should('be.visible')
      cy.get('input[placeholder="请输入手机号码"]').should('be.visible')
      cy.contains('button', '查询').should('be.visible')
      cy.contains('button', '重置').should('be.visible')
    })

    it('输入用户名并搜索', () => {
      cy.get('input[placeholder="请输入用户名称"]').type('张三')
      cy.contains('button', '查询').click()
      cy.wait(500)
    })

    it('重置搜索条件', () => {
      cy.get('input[placeholder="请输入用户名称"]').type('测试')
      cy.contains('button', '重置').click()
      cy.get('input[placeholder="请输入用户名称"]').should('have.value', '')
    })
  })

  describe('表格功能', () => {
    it('表格列正确显示', () => {
      cy.get('.el-table').should('be.visible')
      cy.get('.el-table__header th').contains('姓名').should('be.visible')
      cy.get('.el-table__header th').contains('年龄').should('be.visible')
      cy.get('.el-table__header th').contains('邮箱').should('be.visible')
      cy.get('.el-table__header th').contains('角色').should('be.visible')
      cy.get('.el-table__header th').contains('状态').should('be.visible')
      cy.get('.el-table__header th').contains('操作').should('be.visible')
    })

    it('表格数据正确渲染', () => {
      cy.get('.el-table__body tr').first().find('td').first().should('be.visible')
    })
  })

  describe('列设置功能', () => {
    it('点击设置按钮显示列设置弹窗', () => {
      cy.get('button').find('.el-icon-setting').closest('button').click()
      cy.get('.column-settings').should('be.visible')
    })

    it('列设置包含全选选项', () => {
      cy.get('button').find('.el-icon-setting').closest('button').click()
      cy.get('.column-settings-header').should('be.visible')
      cy.get('.column-settings-header input[type="checkbox"]').should('be.visible')
    })

    it('列设置包含所有列选项', () => {
      cy.get('button').find('.el-icon-setting').closest('button').click()
      cy.get('.column-settings').should('contain', '姓名')
      cy.get('.column-settings').should('contain', '年龄')
      cy.get('.column-settings').should('contain', '邮箱')
      cy.get('.column-settings').should('contain', '角色')
      cy.get('.column-settings').should('contain', '状态')
    })

    it('取消勾选列后表格列消失', () => {
      cy.get('button').find('.el-icon-setting').closest('button').click()
      // 取消勾选年龄列
      cy.get('.column-settings .el-checkbox').contains('年龄').find('input').uncheck()
      // 点击其他地方关闭弹窗
      cy.get('body').click(0, 0)
      cy.get('.el-table__header th').contains('年龄').should('not.be.visible')
    })

    it('勾选列后表格列显示', () => {
      // 先取消勾选
      cy.get('button').find('.el-icon-setting').closest('button').click()
      cy.get('.column-settings .el-checkbox').contains('姓名').find('input').uncheck()
      cy.get('body').click(0, 0)

      // 再勾选回来
      cy.get('button').find('.el-icon-setting').closest('button').click()
      cy.get('.column-settings .el-checkbox').contains('姓名').find('input').check()
      cy.get('body').click(0, 0)

      cy.get('.el-table__header th').contains('姓名').should('be.visible')
    })

    it('全选功能', () => {
      cy.get('button').find('.el-icon-setting').closest('button').click()
      // 取消一个选项
      cy.get('.column-settings .el-checkbox').contains('姓名').find('input').uncheck()
      // 点击全选
      cy.get('.column-settings-header input[type="checkbox"]').check()
      // 验证所有列都显示
      cy.get('body').click(0, 0)
      cy.get('.el-table__header th').contains('姓名').should('be.visible')
      cy.get('.el-table__header th').contains('年龄').should('be.visible')
    })
  })

  describe('多选功能', () => {
    it('勾选表格行', () => {
      cy.get('.el-table__body .el-checkbox').first().check()
      cy.get('.el-table__body .el-checkbox').first().should('be.checked')
    })

    it('批量删除按钮状态变化', () => {
      // 默认禁用状态
      cy.contains('button', '批量删除').should('be.disabled')

      // 勾选一行
      cy.get('.el-table__body .el-checkbox').first().check()
      cy.contains('button', '批量删除').should('not.be.disabled')
    })

    it('批量删除功能', () => {
      // 勾选多行
      cy.get('.el-table__body .el-checkbox').eq(0).check()
      cy.get('.el-table__body .el-checkbox').eq(1).check()

      // 点击批量删除
      cy.contains('button', '批量删除').click()

      // 确认对话框
      cy.get('.el-message-box').should('be.visible')
      cy.contains('button', '确定').click()

      // 验证成功提示
      cy.get('.el-message').should('contain', '删除成功')
    })
  })

  describe('操作功能', () => {
    it('新增用户', () => {
      cy.contains('button', '新增').click()
      cy.get('.el-dialog').should('be.visible')
      cy.get('.el-dialog__title').should('contain', '新增')
    })

    it('编辑用户', () => {
      cy.get('.el-table__body tr').first().find('button').contains('编辑').click()
      cy.get('.el-dialog').should('be.visible')
    })

    it('删除用户', () => {
      cy.get('.el-table__body tr').first().find('button').contains('删除').click()
      cy.get('.el-message-box').should('be.visible')
      cy.contains('button', '确定').click()
      cy.get('.el-message').should('contain', '删除成功')
    })
  })

  describe('重置密码功能', () => {
    it('打开重置密码对话框', () => {
      cy.get('.el-table__body tr').first().find('button').contains('编辑').click()
      cy.get('.el-dialog').should('be.visible')
    })

    it('密码验证', () => {
      cy.get('.el-table__body tr').first().find('button').contains('编辑').click()
      cy.get('input[placeholder="请输入新密码"]').type('123456')
      cy.get('input[placeholder="请再次输入新密码"]').type('654321')
      cy.get('.el-dialog button').contains('确定').click()
      cy.get('.el-form-item__error').should('contain', '两次输入的密码不一致')
    })
  })

  describe('分配角色功能', () => {
    it('打开分配角色对话框', () => {
      cy.get('.el-table__body tr').first().find('button').contains('编辑').click()
      cy.get('.el-dialog').should('be.visible')
    })
  })

  describe('分页功能', () => {
    it('分页组件显示', () => {
      cy.get('.el-pagination').should('be.visible')
      cy.get('.el-pagination__total').should('contain', '共')
    })

    it('切换页码', () => {
      cy.contains('.el-pagination button', '下一页').click()
      cy.wait(300)
    })

    it('切换每页条数', () => {
      cy.get('.el-pagination .el-select').click()
      cy.get('.el-pagination .el-select-dropdown__item').contains('20').click()
      cy.wait(300)
    })
  })

  describe('搜索显示/隐藏', () => {
    it('默认显示搜索区域', () => {
      cy.get('.search-card').should('be.visible')
    })

    it('隐藏搜索区域', () => {
      cy.contains('button', '隐藏').click()
      cy.get('.search-card').should('not.be.visible')
    })

    it('显示搜索区域', () => {
      cy.contains('button', '隐藏').click()
      cy.contains('button', '显示').click()
      cy.get('.search-card').should('be.visible')
    })
  })
})
