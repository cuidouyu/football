import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('开始填充种子数据...');

  // 创建用户
  const password = await bcrypt.hash('123456', 10);

  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'zhangsan@school.com',
        password,
        name: '张三',
        emailVerified: true,
      },
    }),
    prisma.user.create({
      data: {
        email: 'lisi@school.com',
        password,
        name: '李四',
        emailVerified: true,
      },
    }),
    prisma.user.create({
      data: {
        email: 'wangwu@school.com',
        password,
        name: '王五',
        emailVerified: true,
      },
    }),
    prisma.user.create({
      data: {
        email: 'zhaoliu@school.com',
        password,
        name: '赵六',
        emailVerified: true,
      },
    }),
  ]);

  console.log(`创建了 ${users.length} 个用户`);

  // 创建校队
  const teams = await Promise.all([
    prisma.team.create({
      data: {
        name: '猛虎队',
        schoolName: '北京市第一中学',
        description: '北京市第一中学足球队，成立于2020年。我们秉承"拼搏进取、团结协作"的精神，在各类比赛中屡获佳绩。球队现有队员22人，教练组3人，是区内最具实力的校园足球队之一。',
        ownerId: users[0].id,
      },
    }),
    prisma.team.create({
      data: {
        name: '飞龙队',
        schoolName: '上海市实验中学',
        description: '上海市实验中学足球队，以技术流打法著称。球队注重培养球员的个人技术和战术素养，多次代表学校参加市级比赛。',
        ownerId: users[1].id,
      },
    }),
    prisma.team.create({
      data: {
        name: '旋风队',
        schoolName: '广州育才中学',
        description: '广州育才中学足球队，以快速反击闻名。球队成立于2019年，短短几年间已经成长为广州市校园足球联赛的强队。',
        ownerId: users[2].id,
      },
    }),
    prisma.team.create({
      data: {
        name: '雄鹰队',
        schoolName: '深圳外国语学校',
        description: '深圳外国语学校足球队，以严密的防守和高效的进攻著称。球队拥有完善的训练体系，每年都有球员入选市青年队。',
        ownerId: users[3].id,
      },
    }),
  ]);

  console.log(`创建了 ${teams.length} 支校队`);

  // 创建队员
  const memberData = [
    // 猛虎队队员
    { name: '张伟', position: 'GK', number: 1, description: '主力门将，反应敏捷，扑救能力出色', teamId: teams[0].id },
    { name: '李强', position: 'DF', number: 2, description: '右后卫，速度快，防守稳健', teamId: teams[0].id },
    { name: '王磊', position: 'DF', number: 4, description: '中后卫，头球能力突出，球队后防核心', teamId: teams[0].id },
    { name: '刘洋', position: 'DF', number: 5, description: '中后卫，经验丰富，组织防守能力强', teamId: teams[0].id },
    { name: '陈明', position: 'DF', number: 3, description: '左后卫，助攻能力强', teamId: teams[0].id },
    { name: '赵鹏', position: 'MF', number: 6, description: '后腰，拦截能力出色', teamId: teams[0].id },
    { name: '孙浩', position: 'MF', number: 8, description: '中场核心，传球精准', teamId: teams[0].id },
    { name: '周杰', position: 'MF', number: 10, description: '前腰，创造力强，定位球专家', teamId: teams[0].id },
    { name: '吴昊', position: 'FW', number: 9, description: '中锋，射手王，进球如麻', teamId: teams[0].id },
    { name: '郑恺', position: 'FW', number: 11, description: '左边锋，突破能力强', teamId: teams[0].id },
    { name: '钱进', position: 'FW', number: 7, description: '右边锋，速度极快', teamId: teams[0].id },
    // 飞龙队队员
    { name: '陆飞', position: 'GK', number: 1, description: '门将，出击果断', teamId: teams[1].id },
    { name: '何伟', position: 'DF', number: 2, description: '右后卫，防守硬朗', teamId: teams[1].id },
    { name: '胡强', position: 'DF', number: 4, description: '中后卫，身体强壮', teamId: teams[1].id },
    { name: '马超', position: 'DF', number: 5, description: '中后卫，位置感好', teamId: teams[1].id },
    { name: '林涛', position: 'DF', number: 3, description: '左后卫，体能充沛', teamId: teams[1].id },
    { name: '杨帆', position: 'MF', number: 6, description: '后腰，长传精准', teamId: teams[1].id },
    { name: '徐峰', position: 'MF', number: 8, description: '中场发动机，控球能力强', teamId: teams[1].id },
    { name: '高远', position: 'FW', number: 9, description: '中锋，技术全面', teamId: teams[1].id },
    { name: '丁一', position: 'FW', number: 11, description: '边锋，速度快', teamId: teams[1].id },
    // 旋风队队员
    { name: '曾毅', position: 'GK', number: 1, description: '门将，弹跳力好', teamId: teams[2].id },
    { name: '罗峰', position: 'DF', number: 4, description: '后防领袖', teamId: teams[2].id },
    { name: '谢军', position: 'MF', number: 8, description: '中场指挥官', teamId: teams[2].id },
    { name: '唐亮', position: 'FW', number: 9, description: '头号射手', teamId: teams[2].id },
    { name: '邓超', position: 'FW', number: 7, description: '边路快马', teamId: teams[2].id },
    // 雄鹰队队员
    { name: '彭帅', position: 'GK', number: 1, description: '稳健的门将', teamId: teams[3].id },
    { name: '蒋涛', position: 'DF', number: 4, description: '后防核心', teamId: teams[3].id },
    { name: '沈浩', position: 'MF', number: 10, description: '天才中场', teamId: teams[3].id },
    { name: '韩冰', position: 'FW', number: 9, description: '冷面射手', teamId: teams[3].id },
    { name: '冯刚', position: 'FW', number: 11, description: '边路突破手', teamId: teams[3].id },
  ];

  const members = await Promise.all(
    memberData.map((m) => prisma.member.create({ data: m }))
  );

  console.log(`创建了 ${members.length} 名队员`);

  // 创建比赛动态
  const now = new Date();
  const matchData = [
    {
      title: '友谊赛大胜飞龙队',
      content: '今天下午，我校猛虎队在主场迎战上海实验飞龙队。经过90分钟的激烈角逐，最终以3:2获胜。\n\n上半场第15分钟，吴昊接周杰妙传率先破门。第32分钟对方扳平比分。下半场第56分钟，郑恺左路突破后传中，吴昊头球梅开二度。第78分钟，对方再次追平。比赛最后时刻，周杰任意球直接破门，锁定胜局！',
      matchDate: new Date(now.getTime() - 2 * 86400000),
      opponent: '飞龙队',
      homeScore: 3,
      awayScore: 2,
      teamId: teams[0].id,
    },
    {
      title: '区级联赛第三轮：猛虎队 vs 旋风队',
      content: '区级联赛第三轮比赛，猛虎队客场挑战旋风队。比赛在广州育才中学体育场进行。\n\n旋风队以快速反击见长，给我们制造了不少麻烦。但最终凭借孙浩和吴昊的进球，2:1艰难取胜。这场胜利让我们暂时排在积分榜第一位！',
      matchDate: new Date(now.getTime() - 5 * 86400000),
      opponent: '旋风队',
      homeScore: 2,
      awayScore: 1,
      teamId: teams[0].id,
    },
    {
      title: '训练日：新战术演练',
      content: '本周训练重点演练了4-3-3阵型的进攻配合。教练组针对下一场比赛的对手特点，制定了详细的战术方案。队员们训练态度积极，状态良好。',
      matchDate: new Date(now.getTime() - 1 * 86400000),
      teamId: teams[0].id,
    },
    {
      title: '联赛首战告捷',
      content: '飞龙队在联赛首轮比赛中主场迎战雄鹰队，以2:0完胜。高远和丁一各入一球，球队整体发挥出色。',
      matchDate: new Date(now.getTime() - 7 * 86400000),
      opponent: '雄鹰队',
      homeScore: 2,
      awayScore: 0,
      teamId: teams[1].id,
    },
    {
      title: '旋风队主场大胜',
      content: '旋风队在主场4:1大胜来访的挑战者，唐亮上演帽子戏法！球队的快速反击打法发挥得淋漓尽致。',
      matchDate: new Date(now.getTime() - 3 * 86400000),
      opponent: '阳光中学',
      homeScore: 4,
      awayScore: 1,
      teamId: teams[2].id,
    },
    {
      title: '雄鹰队友谊赛',
      content: '雄鹰队与深圳中学进行了一场友谊赛，最终1:1战平。沈浩打入一球。通过这场比赛，教练组发现了球队在防守端需要改进的地方。',
      matchDate: new Date(now.getTime() - 4 * 86400000),
      opponent: '深圳中学',
      homeScore: 1,
      awayScore: 1,
      teamId: teams[3].id,
    },
    {
      title: '校际杯半决赛晋级！',
      content: '猛虎队在校际杯半决赛中以2:0淘汰了对手，成功晋级决赛！吴昊和郑恺各入一球。决赛将在下周末进行，让我们期待冠军！',
      matchDate: new Date(now.getTime() - 10 * 86400000),
      opponent: '朝阳中学',
      homeScore: 2,
      awayScore: 0,
      teamId: teams[0].id,
    },
  ];

  const matches = await Promise.all(
    matchData.map((m) => prisma.match.create({ data: m }))
  );

  console.log(`创建了 ${matches.length} 条比赛动态`);

  console.log('\n种子数据填充完成！');
  console.log('测试账号（密码均为 123456）：');
  console.log('  - zhangsan@school.com (猛虎队 - 北京市第一中学)');
  console.log('  - lisi@school.com (飞龙队 - 上海市实验中学)');
  console.log('  - wangwu@school.com (旋风队 - 广州育才中学)');
  console.log('  - zhaoliu@school.com (雄鹰队 - 深圳外国语学校)');
}

main()
  .catch((e) => {
    console.error('种子数据填充失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
