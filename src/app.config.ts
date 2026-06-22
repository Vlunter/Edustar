export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/chat/chat',
    'pages/settings/settings',
    'pages/profile/profile'
  ],
  tabBar: {
    color: '#999999',
    selectedColor: '#4A90D9',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '首页',
        iconPath: 'assets/icons/home.png',
        selectedIconPath: 'assets/icons/home-active.png'
      },
      {
        pagePath: 'pages/chat/chat',
        text: '对话',
        iconPath: 'assets/icons/chat.png',
        selectedIconPath: 'assets/icons/chat-active.png'
      },
      {
        pagePath: 'pages/profile/profile',
        text: '学情',
        iconPath: 'assets/icons/profile.png',
        selectedIconPath: 'assets/icons/profile-active.png'
      }
    ]
  },
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#4A90D9',
    navigationBarTitleText: '启智·星图',
    navigationBarTextStyle: 'white'
  }
})
