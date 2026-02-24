# yz-platform 义诊平台 E2E 测试报告

## 测试信息
- **测试日期**: 2026-02-21
- **测试人员**: [填写测试人员]
- **测试环境**: Windows 11, Chrome浏览器
- **应用版本**: v0.1.0
- **服务地址**: http://localhost:3001
- **测试类型**: 完整端到端业务流程测试

---

## 一、环境准备检查

### 1.1 服务器启动
- [x] 开发服务器已启动
- [x] 访问地址: http://localhost:3001
- [ ] 首页加载正常
- [ ] 无控制台错误

### 1.2 测试标签页准备

请按以下顺序打开浏览器标签页：

| 序号 | 用途 | URL | 测试账号 | 状态 |
|-----|------|-----|---------|------|
| 1 | 身份登记台 | http://localhost:3001/registration | reg01/123456 | [ ] |
| 2 | 签到分诊台 | http://localhost:3001/triage | triage01/123456 | [ ] |
| 3 | 医生诊室1 | http://localhost:3001/doctor | doc01/123456 (内科-张恒) | [ ] |
| 4 | 医生诊室2 | http://localhost:3001/doctor | doc02/123456 (内科-赵敏) | [ ] |
| 5 | 中药房 | http://localhost:3001/pharmacy | pharm01/123456 | [ ] |
| 6 | 西药房 | http://localhost:3001/pharmacy | pharm02/123456 | [ ] |

**注意**: 所有密码均为 `123456`

### 1.3 数据初始化确认
打开浏览器控制台（F12），执行以下命令确认数据已初始化：

```javascript
// 查看系统配置
console.log('系统配置:', JSON.parse(localStorage.getItem('yz_config')))

// 查看初始患者数量
console.log('初始患者数:', JSON.parse(localStorage.getItem('yz_patients')).length)

// 查看药品库存
console.log('药品总数:', JSON.parse(localStorage.getItem('yz_meds')).length)
```

**数据重置命令**（如需重新测试）：
```javascript
localStorage.clear()
location.reload()
```

---

## 二、完整 E2E 测试流程

### 测试目标
验证一个患者从登记 → 分诊 → 接诊 → 取药的完整业务流程

---

### 步骤 1: 身份登记台 - 创建新患者

#### 操作步骤
1. [ ] 打开登记台标签页 http://localhost:3001/registration
2. [ ] 使用账号 `reg01` / `123456` 登录
3. [ ] 点击"读身份证"按钮
4. [ ] 验证表单自动填充：
   - [ ] 姓名已填充
   - [ ] 性别已填充
   - [ ] 身份证号已填充（18位）
   - [ ] 出生日期已填充
   - [ ] 年龄已自动计算
5. [ ] 手动输入联系电话: `13912345678`
6. [ ] 点击"生成义诊凭证"
7. [ ] **记录生成的义诊编号**: ________________

#### 验证要点
- [ ] 读卡状态提示正确显示
- [ ] 年龄自动计算准确（从身份证号或出生日期）
- [ ] 义诊编号连续递增（6位数字，如：000109）
- [ ] 二维码正常显示且清晰
- [ ] 患者状态显示为 "已登记"
- [ ] "今日登记"统计数量 +1
- [ ] "待分诊"统计数量 +1

#### 测试二维码功能
- [ ] 点击"预览/打印"按钮
- [ ] 打印对话框正常打开
- [ ] 凭证信息显示完整（姓名脱敏、身份证脱敏、二维码、义诊编号）

#### 问题记录
<details>
<summary>点击展开记录问题</summary>

**问题 #**:
- **严重程度**: [ ] 致命 / [ ] 严重 / [ ] 一般 / [ ] 优化
- **描述**:
- **截图/错误信息**:

</details>

---

### 步骤 2: 签到分诊台 - 签到并分配诊室

#### 操作步骤
1. [ ] 打开分诊台标签页 http://localhost:3001/triage
2. [ ] 使用账号 `triage01` / `123456` 登录
3. [ ] 在"手动输入义诊编号"框输入刚才记录的编号：________________
4. [ ] 点击"识别患者信息"
5. [ ] 验证患者基本信息正确显示：
   - [ ] 姓名
   - [ ] 性别
   - [ ] 年龄
   - [ ] 联系电话
   - [ ] 登记时间
6. [ ] 填写分诊信息：
   - **身体情况描述**: `平时体质虚弱，容易感冒`
   - **基本病情**: `胃痛、消化不良，持续2天`
7. [ ] 选择科室: `内科`
8. [ ] 观察诊室负载情况：
   - [ ] 诊室卡片显示诊室名称
   - [ ] 显示医生姓名
   - [ ] 显示当前排队人数
9. [ ] 点击"自动分配"按钮
10. [ ] 验证系统选择了内科中排队人数最少的诊室
11. [ ] 记录分配的诊室: ________________
12. [ ] 点击"完成分诊"

#### 验证要点
- [ ] 手动输入编号能正确识别患者
- [ ] 患者信息展示完整
- [ ] 自动分配算法正确（选择排队最少的诊室）
- [ ] 可以手动选择诊室（测试点击其他诊室卡片）
- [ ] 患者状态从 "已登记" 变为 "已分诊"
- [ ] 分诊时间戳已生成
- [ ] department、roomId、roomName、doctorName 字段已填充
- [ ] "待分诊"统计数量 -1
- [ ] "已分诊"统计数量 +1
- [ ] 分诊记录出现在"分诊列表"中

#### 控制台验证
```javascript
let patients = JSON.parse(localStorage.getItem('yz_patients'))
let patient = patients.find(p => p.code === '填入您的编号')
console.log('患者状态:', patient.status)  // 应为 "triaged"
console.log('分诊科室:', patient.department)  // 应为 "内科"
console.log('分诊诊室:', patient.roomName)
console.log('医生姓名:', patient.doctorName)
```

#### 问题记录
<details>
<summary>点击展开记录问题</summary>

**问题 #**:
- **严重程度**: [ ] 致命 / [ ] 严重 / [ ] 一般 / [ ] 优化
- **描述**:
- **截图/错误信息**:

</details>

---

### 步骤 3: 医生诊室 - 接诊并开具处方

#### 操作步骤
1. [ ] 打开对应医生的标签页（根据上一步分配的诊室）
   - 如果分配到"内科诊室 1"，使用 `doc01` / `123456`
   - 如果分配到"内科诊室 2"，使用 `doc02` / `123456`
2. [ ] 验证左侧"候诊"列表中出现该患者
3. [ ] 候诊人数统计是否正确: ________________
4. [ ] 在"手动输入义诊编号"框输入：________________
5. [ ] 点击"识别患者信息"
6. [ ] 查看患者的分诊信息：
   - [ ] 身体情况描述显示正确
   - [ ] 基本病情显示正确
7. [ ] 填写诊疗信息：
   - **病案描述**: `慢性胃炎，建议调整饮食结构`
   - **注意事项**: `少食多餐，避免生冷辛辣食物，规律作息`
8. [ ] 开具处方：
   - [ ] 搜索"阿莫西林"，点击添加
   - [ ] 修改数量为 `2` 盒
   - [ ] 搜索"维生素C"，点击添加
   - [ ] 数量保持 `1` 瓶
9. [ ] 验证库存提示：
   - [ ] 阿莫西林显示"库存充足"或库存数量
   - [ ] 维生素C显示"库存充足"或库存数量
10. [ ] 选择药房: `西药房 1`
11. [ ] 点击"完成接诊并下发处方"

#### 验证要点
- [ ] 候诊列表只显示分配到当前诊室的患者
- [ ] 候诊人数统计正确
- [ ] 患者分诊信息正确显示
- [ ] 药品搜索功能正常（支持模糊匹配）
- [ ] 处方清单正确显示：
  - [ ] 药品名称
  - [ ] 数量
  - [ ] 单位
- [ ] 库存状态正确提示
- [ ] 可以修改处方数量
- [ ] 可以移除处方项（测试功能）
- [ ] 患者状态从 "triaged" 变为 "diagnosed"
- [ ] diagnosisAt 时间戳已生成
- [ ] diagnosis、notes、prescription、pharmacyId、pharmacyName 字段已填充
- [ ] 候诊列表中该患者消失
- [ ] "已接诊"列表中该患者出现

#### 控制台验证
```javascript
let patients = JSON.parse(localStorage.getItem('yz_patients'))
let patient = patients.find(p => p.code === '填入您的编号')
console.log('患者状态:', patient.status)  // 应为 "diagnosed"
console.log('诊断信息:', patient.diagnosis)
console.log('处方:', patient.prescription)
console.log('指定药房:', patient.pharmacyName)
```

#### 问题记录
<details>
<summary>点击展开记录问题</summary>

**问题 #**:
- **严重程度**: [ ] 致命 / [ ] 严重 / [ ] 一般 / [ ] 优化
- **描述**:
- **截图/错误信息**:

</details>

---

### 步骤 4: 药房 - 核对处方并发药

#### 操作步骤
1. [ ] 打开西药房标签页 http://localhost:3001/pharmacy
2. [ ] 使用账号 `pharm02` / `123456` 登录（西药房 1）
3. [ ] 验证"待取药"列表中出现该患者
4. [ ] 待取药人数统计: ________________
5. [ ] 在"手动输入义诊编号"框输入：________________
6. [ ] 点击"识别患者信息"
7. [ ] 核对处方详情：
   - [ ] 患者姓名正确
   - [ ] 诊室医生正确
   - [ ] 指定药房正确
   - [ ] 处方时间显示
8. [ ] 验证药品清单：
   - [ ] 阿莫西林 2 盒
   - [ ] 维生素C 1 瓶
9. [ ] 验证库存检查：
   - [ ] 每个药品显示库存状态（充足/偏低）
   - [ ] 显示库存对比（库存 XX / 需求 XX）
10. [ ] 点击"发药完成并核销"

#### 验证要点
- [ ] 待取药列表只显示分配到当前药房的患者
- [ ] 待取药人数统计正确
- [ ] 处方详情显示完整
- [ ] 库存检查逻辑正确（stock >= qty 显示充足）
- [ ] 如果库存不足，应禁用发药按钮（可另外测试）
- [ ] 发药后患者状态从 "diagnosed" 变为 "dispensed"
- [ ] dispensedAt 时间戳已生成
- [ ] 药品库存正确扣减
- [ ] 待取药列表中该患者消失
- [ ] 已取药列表中该患者出现

#### 库存扣减验证
发药前记录库存：
```javascript
let meds = JSON.parse(localStorage.getItem('yz_meds'))
let amoxicillin = meds.find(m => m.name === '阿莫西林')
let vitaminC = meds.find(m => m.name === '维生素C')
console.log('发药前阿莫西林库存:', amoxicillin.stock)
console.log('发药前维生素C库存:', vitaminC.stock)
```

发药后验证库存：
```javascript
let meds = JSON.parse(localStorage.getItem('yz_meds'))
let amoxicillin = meds.find(m => m.name === '阿莫西林')
let vitaminC = meds.find(m => m.name === '维生素C')
console.log('发药后阿莫西林库存:', amoxicillin.stock)  // 应减少2
console.log('发药后维生素C库存:', vitaminC.stock)  // 应减少1
```

#### 患者状态验证
```javascript
let patients = JSON.parse(localStorage.getItem('yz_patients'))
let patient = patients.find(p => p.code === '填入您的编号')
console.log('患者状态:', patient.status)  // 应为 "dispensed"
console.log('发药时间:', patient.dispensedAt)
```

#### 问题记录
<details>
<summary>点击展开记录问题</summary>

**问题 #**:
- **严重程度**: [ ] 致命 / [ ] 严重 / [ ] 一般 / [ ] 优化
- **描述**:
- **截图/错误信息**:

</details>

---

### 步骤 5: 全流程验证

#### 登记台验证
1. [ ] 回到登记台标签页
2. [ ] 切换到"登记列表"标签页
3. [ ] 搜索患者编号：________________
4. [ ] 验证患者状态显示: `已取药`

#### 数据完整性验证
打开浏览器控制台，执行：

```javascript
let patients = JSON.parse(localStorage.getItem('yz_patients'))
let patient = patients.find(p => p.code === '填入您的编号')

// 完整数据检查
console.log('=== 患者完整数据 ===')
console.log('义诊编号:', patient.code)
console.log('患者姓名:', patient.name)
console.log('状态:', patient.status)  // 应为 "dispensed"
console.log('')
console.log('=== 时间戳顺序 ===')
console.log('登记时间:', patient.createdAt)
console.log('分诊时间:', patient.triageAt)
console.log('接诊时间:', patient.diagnosisAt)
console.log('发药时间:', patient.dispensedAt)
console.log('')
console.log('=== 业务数据 ===')
console.log('科室:', patient.department)
console.log('诊室:', patient.roomName)
console.log('医生:', patient.doctorName)
console.log('药房:', patient.pharmacyName)
console.log('诊断:', patient.diagnosis)
console.log('处方:', patient.prescription)
```

#### 最终验证要点
- [ ] 患者状态为 "dispensed"
- [ ] 时间戳顺序正确：createdAt < triageAt < diagnosisAt < dispensedAt
- [ ] 所有必填字段完整填充（无空值）
- [ ] 药品库存已正确扣减

---

## 三、E2E 测试结果汇总

### 3.1 测试通过标准
- [ ] 完整 E2E 流程无阻断（患者能从登记走到取药）
- [ ] 数据流转正确（状态转换、时间戳、字段填充）
- [ ] 库存管理准确（发药后库存正确扣减）
- [ ] 无致命级别问题
- [ ] 严重级别问题 < 3 个

### 3.2 测试执行统计
- **测试开始时间**: ________________
- **测试结束时间**: ________________
- **总耗时**: ________________
- **测试患者编号**: ________________

### 3.3 问题统计

| 严重程度 | 数量 | 问题编号 |
|---------|------|---------|
| 致命 | 0 | |
| 严重 | 0 | |
| 一般 | 0 | |
| 优化 | 0 | |

### 3.4 总体评价

**核心流程是否畅通**: [ ] 是 / [ ] 否

**主要问题**:


**改进建议**:


---

## 四、附录

### 4.1 测试账号汇总

| 角色 | 账号 | 密码 | 关联诊室/药房 |
|-----|------|------|--------------|
| 身份登记台 | reg01 | 123456 | - |
| 签到分诊台 | triage01 | 123456 | - |
| 内科医生1 | doc01 | 123456 | 内科诊室 1 (张恒) |
| 内科医生2 | doc02 | 123456 | 内科诊室 2 (赵敏) |
| 中药房 | pharm01 | 123456 | 中药房 1 |
| 西药房 | pharm02 | 123456 | 西药房 1 |

### 4.2 快速命令参考

#### 查看所有患者
```javascript
JSON.parse(localStorage.getItem('yz_patients'))
```

#### 查看系统配置
```javascript
JSON.parse(localStorage.getItem('yz_config'))
```

#### 查看药品库存
```javascript
JSON.parse(localStorage.getItem('yz_meds'))
```

#### 查询特定患者
```javascript
let patients = JSON.parse(localStorage.getItem('yz_patients'))
patients.find(p => p.code === '000109')
```

#### 清空所有数据重置
```javascript
localStorage.clear()
location.reload()
```

#### 导出备份数据
```javascript
const backup = {
  patients: localStorage.getItem('yz_patients'),
  rooms: localStorage.getItem('yz_rooms'),
  pharmacies: localStorage.getItem('yz_pharmacies'),
  meds: localStorage.getItem('yz_meds'),
  staff: localStorage.getItem('yz_staff'),
  config: localStorage.getItem('yz_config')
}
console.log(JSON.stringify(backup, null, 2))
```

### 4.3 测试数据参考

**示例患者信息**：
- 姓名：测试患者A
- 性别：男
- 身份证号：110101199001011234
- 出生日期：1990-01-01
- 联系电话：13900001234

**示例分诊信息**：
- 身体情况：长期感冒，体质虚弱
- 基本病情：咳嗽、流鼻涕、轻微发热

**示例诊断信息**：
- 病案描述：急性上呼吸道感染，建议休息并服用消炎药
- 注意事项：多饮水，避免辛辣食物，3天后复诊

---

## 测试完成签字

- **测试人员**: ________________
- **签字日期**: ________________
- **审核人员**: ________________
- **审核日期**: ________________
