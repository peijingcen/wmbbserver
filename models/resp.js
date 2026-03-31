'use strict';

var mysql_query = require('../mysql/mysql_query');

var nodemailer = require('nodemailer');
var transporter = nodemailer.createTransport({
  host: 'smtp.mxhichina.com',
  port: 465,
  secure: true,
  auth: {
    user: 'wmbb@wumaobang.com',
    pass: '73-Vk9ff'
  }
});

//添加明细
module.exports.addDepoResp = function(user, comp, ID, bID, cabType, curr, amount, balance, labe, callback) {
  mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, ID, bID, cabType, curr, amount, balance, creatTime, labe) ' +
    'VALUES( ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?);',
    [user, comp, ID, bID, cabType, curr, amount, balance, labe], callback);
};

//发送邮件
const sendMail = function (sender, serv, servOpti, port, sendTo) {
  var compAlia, senderName, servName, servOptiName, portName;
  mysql_query('select ifNull(tb.compAlia, ta.compAlia) compAlia, ta.name ' +
    'from wm_user ta left join wm_comp tb on ta.comp = tb.comp where ta.user = ?;', [sender], function (err, result) {
    compAlia = result[0].compAlia;
    senderName = result[0].name;
    mysql_query('select servName from wm_serv where serv = ?;', [serv], function (err, result) {
      servName = result[0].servName;
      mysql_query('select name from wm_servOpti where servOpti = ?;', [servOpti], function (err, result) {
        servOptiName = result[0].name;
        mysql_query('select portName from wm_port where port = ?;', [port], function (err, result) {
          portName = result[0].portName;
          mysql_query('select userAcco from wm_user where user = ?;', [sendTo], function (err, result) {
            var mailOptions = {
              from: '物贸帮帮平台 <wmbb@wumaobang.com>',
              to: result[0].userAcco,
              subject: '询盘通知',
              text: '您收到一个来自（' + compAlia + '）的（' + servName + '）的（' + servOptiName
              + '）口岸是（' + portName + '）的 回复。请及时处理或者回复。马上登录 www.wumaobang.com  来获取业务了。' +
              '如有问题，可联系平台客服， 客服QQ1:2970416623、客服QQ2:3194308662、客服QQ3:2594957848。手机(微信): 13505741577。',
              html: '您收到一个来自（' + compAlia + '）的（' + servName + '）的（' + servOptiName
              + '）口岸是（' + portName + '）的 回复。请及时处理或者回复。马上登录 www.wumaobang.com  来获取业务了。<br>' +
              '如有问题，可联系平台客服， 客服QQ1:2970416623、客服QQ2:3194308662、客服QQ3:2594957848。手机(微信): 13505741577。'
            };
            //transporter.sendMail(mailOptions);
          });
        });
      });
    });
  });
};

//回复详情简要版
module.exports.getRespLite = function (resp, callback) {
  mysql_query('SELECT tb.cons, tb.conser, tb.isGuar, tc.servDisp, tc.curr, tc.depo, ta.trcurr, ta.trdepo, ta.resper, tb.ccto consccto, '+
  	'td.compName reqcompName, td.compAlia reqcompAlia, te.compName rescompName, te.compAlia rescompAlia  FROM wm_resp ta ' +
    'INNER JOIN wm_cons tb ON ta.cons = tb.cons ' +
    'LEFT JOIN wm_servDisp tc ON tc.cons = tb.cons ' +
    'LEFT JOIN v_user td on td.user = tb.conser ' +
    'LEFT JOIN v_user te on te.user = ta.resper ' +
    'WHERE ta.resp = ?;', [resp], callback);
};

//回复
module.exports.newResp = function (resp, userName, respMemo, ccto, expiTime, lastShutTime, delayhours, trcurr, trdepo, callback) {
  var resper;
  var comp;
  var cctos;
  mysql_query('select user, comp from wm_user where userAcco = ? or (mobi = ? and mobiBind = 1);',
    [userName, userName], function (err, result) {
      resper = result[0].user;
      comp = result[0].comp;
      mysql_query('select 1 from wm_resp where resp = ? and resper = 0;', [resp], function (err, result) {
        if (result.length) {
          mysql_query('update wm_resp set resper = ?, respTime = now(), respMemo = ?, ccto = ?, expiTime = ?, ' +
            'lastShutTime = ?, delayhours=?, respStat = 10, trcurr = ?, trdepo = ? where resp = ?;', 
            [resper, respMemo, ccto, expiTime, lastShutTime, delayhours, trcurr, trdepo, resp],
            function (err, result) {
            cctos = [''];
            JSON.parse(ccto).forEach(function (m) {
              cctos.push(m.user);
            });
            cctos.push('');
            mysql_query('insert into wm_respRead (resp, user) select distinct ?, ta.user ' +
              'from wm_user ta where locate(concat(\',\', ta.user, \',\'), ?) > 0 and ta.user <> ? ;',
              [resp, cctos.join(','), resper]);
            callback(err, result);
          });
        }
        else {
          mysql_query('insert into wm_resp (cons, comp, reci, resper, respTime, respMemo, ccto, expiTime, lastShutTime, delayhours, trcurr, trdepo, ' +
            'respStat, skip) select cons, comp, reci, ?, now(), ?, ?, ?, ?, ?, ?, ?, 10, 0 ' +
            'from wm_resp where resp = ?;', [resper, respMemo, ccto, expiTime, lastShutTime, delayhours, trcurr, trdepo, resp], function (err, result) {
            cctos = [''];
            JSON.parse(ccto).forEach(function (m) {
              cctos.push(m.user);
            });
            cctos.push('');
            mysql_query('insert into wm_respRead (resp, user) select distinct ?, ta.user ' +
              'from wm_user ta where locate(concat(\',\', ta.user, \',\'), ?) > 0 and ta.user <> ? ;',
              [result.insertId, cctos.join(','), resper]); 
            callback(err, result);
          });
        }
        mysql_query('select ta.conser, ta.mngr, ta.ccto, ta.serv, ta.servOpti, ta.port ' +
          'from wm_cons ta inner join wm_resp tb on ta.cons = tb.cons ' +
          'where tb.resp =  ?;', [resp], function (err, res) {
          if (res[0].mngr) {
            mysql_query('select nrsf from wm_user where user = ?;', [res[0].mngr], function (err, result) {
              if (result[0].nrsf) {
                sendMail(resper, res[0].serv, res[0].servOpti, res[0].port, res[0].mngr);
              }
            });
          }
          JSON.parse(res[0].ccto).forEach(function (u) {
            mysql_query('select nrsc from wm_user where user = ?;', [u.user], function (err, result) {
              if (result[0].nrsc) {
                sendMail(resper, res[0].serv, res[0].servOpti, res[0].port, u.user);
              }
            });
          });
          mysql_query('select nrsp from wm_user where user = ?;', [res[0].conser], function (err, result) {
            if (result[0].nrsp) {
              sendMail(resper, res[0].serv, res[0].servOpti, res[0].port, res[0].conser);
            }
          });
        });
      });
    });
};

//读取未读
module.exports.getRespUnread = function (userName, callback){
  mysql_query('SELECT COUNT(1) unreadCount FROM wm_respRead ta INNER JOIN wm_user tb ON ta.`user` = tb.`user` ' +
    'WHERE (tb.userAcco = ? OR (tb.mobi = ? AND tb.mobiBind = 1)) AND ta.readTime IS NULL;', [userName, userName],callback);
};

//回复列表数量
module.exports.getRespsCount = function (userName, cons, serv, servOpti, port, respStat, respTimeFrom,
                                    respTimeTo, unrespOnly, callback) {
  var param = [];
  var sql = 'select count(1) AS totalRows  ' +
    'from wm_resp ta ' +
    'inner join wm_cons tb on ta.cons = tb.cons ' +
    'left join wm_serv tc on tb.serv = tc.serv ' +
    'left join wm_port td on tb.port = td.port ' +
    'left join wm_servOpti te on tb.servOpti = te.servOpti ' +
    'left join wm_user tg on tb.conser = tg.user ' +
    'left join wm_user th on tb.mngr = th.user ';
  if (cons) {
    sql += 'inner join ( select ta.cons, tb.readTime from wm_cons ta inner join wm_consRead tb on ta.cons = tb.cons ' +
      'inner join wm_user tc on tb.user = tc.user where tc.userAcco = ? or (tc.mobi = ? and tc.mobiBind = 1) ' +
      'union select ta.cons, ta.consTime from wm_cons ta inner join wm_user tb on ta.conser = tb.user where tb.userAcco = ? or ' +
      '(tb.mobi = ? and tb.mobiBind = 1)) ti on ta.cons = ti.cons ';
    param.push(userName);
    param.push(userName);
    param.push(userName);
    param.push(userName);
  }
  else {
    sql += 'inner join ( select ta.resp, tb.readTime from wm_resp ta inner join wm_respRead tb on ta.resp = tb.resp ' +
      'inner join wm_user tc on tb.user = tc.user where tc.userAcco = ? or (tc.mobi = ? and tc.mobiBind = 1) ' +
      'union select ta.resp, ta.respTime from wm_resp ta inner join wm_user tb on ta.resper = tb.user or ta.reci = tb.user ' +
      'where tb.userAcco = ? or (tb.mobi = ? and tb.mobiBind = 1)) ti on ta.resp = ti.resp ';
    param.push(userName);
    param.push(userName);
    param.push(userName);
    param.push(userName);
  }
  sql += 'left join wm_user tk on ta.resper = tk.user ' +
    'left join wm_comp tl on ta.comp = tl.comp left join wm_comp tm on tb.comp = tm.comp ' +
    'left join wm_VIP tn on (tb.conser = tn.user or (tb.comp <> 0 and tb.comp = tn.comp)) and ' +
    'tn.checked = 1 and now() >= tn.startTime and timestampDiff(DAY, now(), tn.endTime) >= 0 ' +
    'left join wm_VIP tp on (ta.resper = tp.user or (ta.comp <> 0 and ta.comp = tp.comp)) and ' +
    'tp.checked = 1 and now() >= tp.startTime and timestampDiff(DAY, now(), tp.endTime) >= 0 left join ( select resp, ' +
    'count(1) comm from wm_respComm group by resp) tq on ta.resp = tq.resp ';
  sql += 'where 1 = 1 ';
  if (cons) {
    sql += 'and ta.cons = ? and resper <> 0 ';
    param.push(cons);
  }
  if (serv) {
    sql += 'and tb.serv = ? ';
    param.push(serv);
  }
  if (servOpti) {
    sql += 'and tb.servOpti = ? ';
    param.push(servOpti);
  }
  if (port) {
    sql += 'and tb.port = ? ';
    param.push(port);
  }
  if (respTimeFrom) {
    sql += 'and ta.respTime >= ? ';
    param.push(respTimeFrom);
  }
  if (respTimeTo) {
    sql += 'and timestampDiff(DAY, ta.respTime, ?) >= 0 ';
    param.push(respTimeTo);
  }
  if (unrespOnly) {
    sql += 'and ta.resper = 0 and ta.respStat = 10 ';
  }
  else {
    sql += 'and ta.respStat <> 60 ';
  }
  if (respStat) {
    sql += 'and ta.respStat = ? ';
    param.push(respStat);
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//回复列表
module.exports.getResps = function (userName, rowCount, pageIndex, cons, serv, servOpti, port, respStat, respTimeFrom,
                                    respTimeTo, unrespOnly, callback) {
  var param = [];
  var sql = 'select ta.resp, ta.cons, tb.serv, tc.servName, tb.servOpti, te.name servOptiName, tb.port, td.portName, ' +
    'tb.conser, tg.userAcco conserAcco, tg.name conserName, ifNull(tm.compAlia, tg.compAlia) consCompAlia, ' +
    'tn.VIPType consVip, tb.consTime, tb.consStat, tb.mngr, th.userAcco mngrAcco, th.name mngrName, ' +
    'ta.resper, tk.userAcco resperAcco, tk.name resperName, ifNull(tl.compAlia, tk.compAlia) respCompAlia, ' +
    'tp.VIPType respVip, ta.respMemo, ta.respTime, ta.respStat, ti.readTime, tq.comm, tb.isGuar, ' +
    'ta.expiTime FWexpiTime, tb.expiDate HFexpiTime, ta.lastShutTime, ta.delayhours, ta.trcurr, ta.trdepo ' +
    'from wm_resp ta ' +
    'inner join wm_cons tb on ta.cons = tb.cons ' +
    'left join wm_serv tc on tb.serv = tc.serv ' +
    'left join wm_port td on tb.port = td.port ' +
    'left join wm_servOpti te on tb.servOpti = te.servOpti ' +
    'left join wm_user tg on tb.conser = tg.user ' +
    'left join wm_user th on tb.mngr = th.user ';
  if (cons) {
    sql += 'inner join ( select ta.cons, tb.readTime from wm_cons ta inner join wm_consRead tb on ta.cons = tb.cons ' +
      'inner join wm_user tc on tb.user = tc.user where tc.userAcco = ? or (tc.mobi = ? and tc.mobiBind = 1) ' +
      'union select ta.cons, ta.consTime from wm_cons ta inner join wm_user tb on ta.conser = tb.user where tb.userAcco = ? or ' +
      '(tb.mobi = ? and tb.mobiBind = 1)) ti on ta.cons = ti.cons ';
    param.push(userName);
    param.push(userName);
    param.push(userName);
    param.push(userName);
  }
  else {
    sql += 'inner join ( select ta.resp, tb.readTime from wm_resp ta inner join wm_respRead tb on ta.resp = tb.resp ' +
      'inner join wm_user tc on tb.user = tc.user where tc.userAcco = ? or (tc.mobi = ? and tc.mobiBind = 1) ' +
      'union select ta.resp, ta.respTime from wm_resp ta inner join wm_user tb on ta.resper = tb.user or ta.reci = tb.user ' +
      'where tb.userAcco = ? or (tb.mobi = ? and tb.mobiBind = 1)) ti on ta.resp = ti.resp ';
    param.push(userName);
    param.push(userName);
    param.push(userName);
    param.push(userName);
  }
  sql += 'left join wm_user tk on ta.resper = tk.user ' +
    'left join wm_comp tl on tk.comp = tl.comp left join wm_comp tm on tb.comp = tm.comp ' +
    'left join wm_VIP tn on (tb.conser = tn.user or (tb.comp <> 0 and tb.comp = tn.comp)) and ' +
    'tn.checked = 1 and now() >= tn.startTime and timestampDiff(DAY, now(), tn.endTime) >= 0 ' +
    'AND tn.memb IN (select max(memb) memb  from wm_VIP where DATEDIFF(NOW(),startTime) >=0 and DATEDIFF(NOW(),endTime) <=0 GROUP BY comp ) ' +
    'left join wm_VIP tp on (ta.resper = tp.user or (ta.comp <> 0 and ta.comp = tp.comp)) and ' +
    'tp.checked = 1 and now() >= tp.startTime and timestampDiff(DAY, now(), tp.endTime) >= 0 ' +
    'AND tp.memb IN (select max(memb) memb  from wm_VIP where DATEDIFF(NOW(),startTime) >=0 and DATEDIFF(NOW(),endTime) <=0 GROUP BY comp ) ' +
    'left join ( select resp, ' +
    'count(1) comm from wm_respComm group by resp) tq on ta.resp = tq.resp ';
  sql += 'where 1 = 1 ';
  if (cons) {
    sql += 'and ta.cons = ? and resper <> 0 ';
    param.push(cons);
  }
  if (serv) {
    sql += 'and tb.serv = ? ';
    param.push(serv);
  }
  if (servOpti) {
    sql += 'and tb.servOpti = ? ';
    param.push(servOpti);
  }
  if (port) {
    sql += 'and tb.port = ? ';
    param.push(port);
  }
  if (respTimeFrom) {
    sql += 'and ta.respTime >= ? ';
    param.push(respTimeFrom);
  }
  if (respTimeTo) {
    sql += 'and timestampDiff(DAY, ta.respTime, ?) >= 0 ';
    param.push(respTimeTo);
  }
  if (unrespOnly) {
    sql += 'and ta.resper = 0 and ta.respStat = 10 ';
  }
  else {
    sql += 'and ta.respStat <> 60 ';
  }
  if (respStat) {
    sql += 'and ta.respStat = ? ';
    param.push(respStat);
  }
  sql += 'order by ta.cons desc, ta.resp desc ';
  if (rowCount && rowCount != 0) {
    sql += 'LIMIT ?, ? ';
    if (!pageIndex) {
      pageIndex = 1;
    }
    param.push((pageIndex - 1) * rowCount);
    param.push(parseInt(rowCount));
  }
  sql += ';';

  mysql_query(sql, param, callback);
};

//详情
module.exports.getResp = function (resp, callback) {
  mysql_query('select ta.resp, ta.cons, tb.serv, tc.servName, tb.servOpti, te.name servOptiName, tb.port, td.portName, ' +
    'tb.consMemo, tb.conser, tg.userAcco conserAcco, tg.name conserName, ifNull(tm.compAlia, tg.compAlia) consCompAlia, ' +
    'tn.checked consVip, tb.consTime, tb.consStat, tb.mngr, th.userAcco mngrAcco, th.name mngrName, ' +
    'ta.respMemo, ta.resper, tk.userAcco resperAcco, tk.name resperName, ifNull(tl.compAlia, tk.compAlia) respCompAlia, ' +
    'tp.checked respVip, ta.respTime, ta.respStat, ta.ccto, tb.isGuar, ta.expiTime FWexpiTime, tb.expiDate HFexpiTime, '+
    'ta.lastShutTime, ta.delayhours, ifNull(ta.trcurr,0) trcurr, ifNull(ta.trdepo,0) trdepo, ta.ccto, ' +
    'ts.curr, ts.depo, ts.resTar, ts.reqTar '+
    'from wm_resp ta ' +
    'inner join wm_cons tb on ta.cons = tb.cons ' +
    'left join wm_serv tc on tb.serv = tc.serv ' +
    'left join wm_port td on tb.port = td.port ' +
    'left join wm_servOpti te on tb.servOpti = te.servOpti ' +
    'left join wm_user tg on tb.conser = tg.user ' +
    'left join wm_user th on tb.mngr = th.user ' +
    'left join wm_user tk on ta.resper = tk.user ' +
    'left join wm_comp tl on ta.comp = tl.comp left join wm_comp tm on tb.comp = tm.comp ' +
    'left join wm_VIP tn on (tb.conser = tn.user or (tb.comp <> 0 and tb.comp = tn.comp)) and ' +
    'tn.checked = 1 and now() >= tn.startTime and timestampDiff(DAY, now(), tn.endTime) >= 0 ' +
    'left join wm_VIP tp on (ta.resper = tp.user or (ta.comp <> 0 and ta.comp = tp.comp)) and ' +
    'tp.checked = 1 and now() >= tp.startTime and timestampDiff(DAY, now(), tp.endTime) >= 0 ' +
    'left join wm_servDisp ts on ta.cons = ts.cons ' +
    'where ta.resp = ? ;', [resp], callback);
};

//中标
module.exports.editState30 = function(resp, user, comp, callback) {
  mysql_query('SELECT ta.cons, tb.isGuar, ta.resp FROM wm_resp ta INNER JOIN wm_cons tb ON ta.cons = tb.cons ' +
    'LEFT JOIN wm_user tc ON tb.conser = tc.`user` ' +
    'WHERE ta.respStat = 10 AND ta.resp = ? AND ( tb.conser = ? OR (tc.comp = ? AND tc.comp > 0));',
    [resp, user, comp],function (err, resCons) {
      if (resCons.length > 0){
        if (resCons[0].isGuar == 1){
          mysql_query('UPDATE wm_resp ta INNER JOIN wm_cons tb ON ta.cons = tb.cons ' +
            'SET ta.respStat = 30, tb.resp = ta.resp, tb.consStat = 30 ' +
            'WHERE ta.resp = ?;', [resCons[0].resp], function (err,resUpResp) {
            mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, ID, bID, billNo, cabType, curr, amount, balance, creatTime, labe) ' +
              'SELECT ta.resper, tb.comp, td.servDisp, ta.resp, NULL, 8, td.curr, td.depo, IFNULL(te.balance,0)+td.depo, NOW(), \'未中标，服务保函定金退回\' ' +
              'FROM wm_resp ta INNER JOIN wm_user tb ON ta.resper = tb.`user` ' +
              'INNER JOIN wm_cons tc ON ta.cons = tc.cons ' +
              'INNER JOIN wm_servDisp td ON td.cons = tc.cons ' +
              'LEFT JOIN v_balance te ON te.user = ta.resper AND td.curr = te.curr ' +
              'WHERE tc.cons = ? AND ta.resp <> ? AND ta.resper > 0;', [resCons[0].cons, resCons[0].resp],function (err, resInResp) {
              if (!err){
                mysql_query('UPDATE wm_servDisp ta LEFT JOIN wm_cons tb ON ta.cons = tb.cons ' +
                  'LEFT JOIN wm_resp tc ON tc.resp = tb.resp SET ta.guarStat = 10, ta.IsEv = 0, ta.resUser = tc.resper, ta.expiTime = tc.expiTime, ' +
                  'ta.lastShutTime = tc.lastShutTime,ta.delayhours = tc.delayhours, ta.trcurr =  tc.trcurr, ta.trdepo = tc.trdepo ' +
                  'WHERE ta.cons = ? AND ta.resUser = 0;', [resCons[0].cons]);
                callback(0,'');
              } else {
                callback(1,'购买失败')
              }
            })
          })
        }
        else {
          mysql_query('UPDATE wm_resp ta INNER JOIN wm_cons tb ON ta.cons = tb.cons ' +
            'SET ta.respStat = 30, tb.resp = ta.resp, tb.consStat = 30 ' +
            'WHERE ta.resp = ?;', [resCons[0].resp], function (err,resUpResp) {
            if (!err){
              callback(0,'');
            } else {
              callback(1,'中标失败');
            }
          })
        }
      }
      else {
        callback(1,'该咨询不存在或已中标！')
      }
    })
};

//生成保函
module.exports.newGuar = function (resp, callback) {
  mysql_query('INSERT INTO wmbb.wm_servDisp (cons, resp, reqUser, resUser, guarType, serv, servOpti, `port`, curr, depo, ' +
    'reqTar, resTar, creatTime, effTime, expiTime, lastShutTime, guarStat) ' +
    'SELECT ta.cons, ta.resp, tb.conser, ta.resper, 1, tb.serv, tb.servOpti, tb.`port`, tb.curr, tb.depo, ' +
    'tb.reqTar, tb.resTar, tb.consTime, NOW(), ta.expiTime, ta.lastShutTime, 10 ' +
    'FROM wm_resp ta INNER JOIN wm_cons tb ON ta.cons = tb.cons WHERE ta.resp = ?;', [resp], callback);
};

//忽略
module.exports.skip = function (resp, callback) {
  mysql_query('update wm_resp set skip = 1 where resp = ?;', [resp], callback);
};

//读取
module.exports.read = function (userName, resp) {
  mysql_query('update wm_respRead ta inner join wm_user tb on ta.user = tb.user set ta.readTime = now() ' +
    'where ta.resp = ? AND (tb.userAcco = ? or (tb.mobi = ? and tb.mobiBind = 1));', [resp, userName, userName]);
};

//获取分数
module.exports.getRespScor = function (resp, callback){
  mysql_query('select respStat, scor from wm_resp where resp = ?;',
    [resp], callback);
};

//评价
module.exports.score = function (resp, scor, scorDet, callback) {
  mysql_query('update wm_resp set scor = ?, scorDet = ?, scorTime = now() where resp = ?;',
    [scor, scorDet, resp], callback);
};