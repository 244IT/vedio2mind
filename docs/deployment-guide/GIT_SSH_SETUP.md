# 服务器 Git SSH 配置指南

本文档介绍如何在 Linux 服务器上配置 SSH 密钥，以便通过 SSH 协议克隆私有 Git 仓库。

## 1. 检查是否已有 SSH 密钥

在服务器终端执行：

```bash
ls -al ~/.ssh
```

如果看到 `id_rsa.pub` 或 `id_ed25519.pub` 文件，说明已有密钥，可以直接跳到第 3 步。

## 2. 生成新的 SSH 密钥

如果没有任何密钥，执行以下命令生成一个新的（推荐使用 ed25519 算法，更安全高效）：

```bash
# 请将邮箱替换为您在 Git 平台注册的邮箱
ssh-keygen -t ed25519 -C "your_email@example.com"
```

- 出现提示 `Enter file in which to save the key` 时，直接按 **回车**（使用默认路径）。
- 出现提示 `Enter passphrase` 时，直接按 **回车**（不设置密码，方便自动化部署）。

## 3. 获取公钥内容

执行以下命令查看并复制公钥内容：

```bash
cat ~/.ssh/id_ed25519.pub
# 或者如果是 rsa 密钥：
# cat ~/.ssh/id_rsa.pub
```

复制输出的内容（以 `ssh-ed25519` 或 `ssh-rsa` 开头的那一整行）。

## 4. 将公钥添加到 Git 平台

### GitHub

1. 登录 GitHub，点击右上角头像 -> **Settings**。
2. 在左侧菜单选择 **SSH and GPG keys**。
3. 点击 **New SSH key**。
4. **Title**: 随便填（例如 `Aliyun Server`）。
5. **Key**: 粘贴刚才复制的公钥内容。
6. 点击 **Add SSH key**。

### Gitee (码云)

1. 登录 Gitee，点击右上角头像 -> **设置**。
2. 在左侧安全设置中选择 **SSH 公钥**。
3. **标题**: 随便填。
4. **公钥**: 粘贴刚才复制的内容。
5. 点击 **确定**。

## 5. 测试连接

回到服务器终端，测试是否能连接成功：

**GitHub:**

```bash
ssh -T git@github.com
```

**Gitee:**

```bash
ssh -T git@gitee.com
```

如果看到类似 `Hi username! You've successfully authenticated...` 的提示，说明配置成功！

## 6. 克隆仓库

现在您可以使用 SSH 地址来克隆仓库了：

```bash
# 注意：地址必须是 git@ 开头的，不能是 https://
git clone git@github.com:your-username/vedio2mind.git
```
