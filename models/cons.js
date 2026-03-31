'use strict';

var mysql_query = require('../mysql/mysql_query');
var nodemailer = require('nodemailer');
var request = require('request');

var transporter = nodemailer.createTransport({
  host: 'smtp.mxhichina.com',
  port: 465,
  secure: true,
  auth: {
    user: 'wmbb@wumaobang.com',
    pass: '73-Vk9ff'
  }
});

//过期处理 服务保函
module.exports.servOverdue = function(callback) {
  var conArr = [], conAllArr = [];
  mysql_query('SELECT cons, isGuar FROM wm_cons WHERE consStat = 10 AND DATEDIFF(NOW(),expiDate) > 0 AND conser > 0;',[],
    function (err, resCons) {
      if(resCons.length > 0){
        resCons.forEach(function (row) {
          conAllArr.push(row.cons);
          if(row.isGuar == 1){
            conArr.push(row.cons);
          }
        });
        mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, cabEnqu, cabRepl, billNo, cabType, curr, amount, balance, creatTime, labe) ' +
          'SELECT ta.conser, ta.comp, ta.cons, NULL, NULL, 7, ta.curr, ta.depo, ta.depo + IFNULL(tc.balance,0), ta.expiDate, \'求服务保函过期\' FROM wm_cons ta '+
          'LEFT JOIN v_balance tc ON ta.conser = tc.user AND ta.curr = tc.curr ' +
          'WHERE ta.cons IN (?);',
          [conArr],function (err, resInCons) {
            mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, cabEnqu, cabRepl, billNo, cabType, curr, amount, balance, creatTime, labe) ' +
              'SELECT ta.resper, tb.comp, ta.cons, ta.resp, NULL, 8, tc.curr, tc.depo, ta.depo + IFNULL(td.balance,0), IF(ta.expiTime < tc.expiDate,ta.expiTime,tc.expiDate), ' +
              '\'服务保函过期\' FROM wm_resp ta INNER JOIN wm_user tb ON ta.resper = tb.`user` INNER JOIN wm_cons tc ON ta.cons = tc.cons ' +
              'LEFT JOIN v_balance td ON tc.resper = td.user AND ta.curr = td.curr ' +
              'WHERE tc.cons IN (?) AND ta.reper > 0;', [conArr],function (err, resInResp) {
              mysql_query('UPDATE wm_cons SET consStat = 20 WHERE cons IN (?);', [conAllArr],function (err, resUpCons) {
                mysql_query('UPDATE wm_resp SET respStat = 20 WHERE cons IN (?);', [conAllArr],callback)
              })
            });
          })
      }
      else {
        callback(0)
      }
    })
};

//添加明细
module.exports.addDepoCon = function(user, comp, cabEnqu, cabType, curr, amount, labe, callback) {
  mysql_query('INSERT INTO wm_cabDepoDet (`user`, comp, cabEnqu, cabType, curr, amount, creatTime, labe) ' +
    'VALUES( ?, ?, ?, ?, ?, ?, NOW(), ?);',
    [user, comp, cabEnqu, cabType, curr, amount, labe], callback);
};

//发邮件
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
              + '）口岸是（' + portName + '）的 咨询。请及时处理或者回复。马上登录 www.wumaobang.com  来获取业务了。' +
              '如有问题，可联系平台客服， 客服QQ1:2970416623、客服QQ2:3194308662、客服QQ3:2594957848。手机(微信): 13505741577。',
              html: '您收到一个来自（' + compAlia + '）的（' + servName + '）的（' + servOptiName
              + '）口岸是（' + portName + '）的 咨询。请及时处理或者回复。马上登录 www.wumaobang.com  来获取业务了。<br>' +
              '如有问题，可联系平台客服， 客服QQ1:2970416623、客服QQ2:3194308662、客服QQ3:2594957848。手机(微信): 13505741577。'
            };
            //transporter.sendMail(mailOptions);
          });
        });
      });
    });
  });
};



//新建
module.exports.newcons = function (userName, serv, servOpti, port, consMemo, sendTo, ccto, match, mngr, expiDate, isGuar,
                                   callback) {
  var conser;
  var cons;
  var comp;
  var sendTos;
  var cctos;
  mysql_query('select user, comp from wm_user where userAcco = ? or (mobi = ? and mobiBind = 1);', [userName, userName],
    function (err, result) {
      conser = result[0].user;
      comp = result[0].comp;
      mysql_query('insert into wm_cons (serv, servOpti, port, consMemo, sendTo, ccto, mngr, expiDate, `match`, comp, conser, consStat, ' +
        'consTime, isGuar) ' +
        'values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 10, now(), ?);',
        [serv, servOpti, port, consMemo, sendTo, ccto, mngr, expiDate, match, comp, conser, isGuar],
        function (err, result) {
          if (result.insertId) {
          	cons = result.insertId;
            cctos = [''];
            JSON.parse(ccto).forEach(function (m) {
              cctos.push(m.user);
            });
            cctos.push('');
            mysql_query('insert into wm_consRead (cons, user) select distinct ?, ta.user ' +
              'from wm_user ta where (locate(concat(\',\', ta.user, \',\'), ?) > 0 or ta.user = ?) ' +
              'and ta.user <> ? ;', [result.insertId, cctos.join(','), mngr, conser]);
            sendTos = [''];
            JSON.parse(sendTo).forEach(function (m) {
              sendTos.push(m.user);
            });
            sendTos.push('');
                                 
            mysql_query('insert into wm_resp (cons, comp, reci, resper, respMemo, respStat, skip) ' +
              'select distinct ?, te.comp, te.user, 0, \'\', 10, 0 from wm_cons ta ' +
              'left join (select ta.serv, ta.servOpti, ta.port, ta.user, ta.comp from wm_cont ta ' +
              'inner join wm_platProv tb on ta.cont = tb.cont and tb.checked = 1 ' +
              'and timestampDiff(DAY, now(), tb.endTime) >= 0 ) tb on ta.serv = tb.serv and ta.servOpti = ' +
              'tb.servOpti and ta.port = tb.port and ta.`match` = 1 ' +
              'inner join wm_user td on ta.conser = td.user ' +
              'inner join wm_user te on locate(concat(\',\', te.user, \',\'), ?) > 0 or ((td.comp <> ' +
              'te.comp and tb.user = te.user) or (ifNull(tb.comp, 0) = 0 and tb.user = te.user and td.user ' +
              '<> te.user)) where ta.cons = ?;',
              [result.insertId, sendTos.join(','), result.insertId]);
            callback(err, result);
            if (mngr) {
              mysql_query('select ncof from wm_user where user = ?;', [mngr], function (err, result) {
                if (result[0].ncof) {
                  sendMail(conser, serv, servOpti, port, mngr);
                }
              });
            }
            JSON.parse(ccto).forEach(function (u) {
              mysql_query('select ncoc from wm_user where user = ?;', [u.user], function (err, result) {
                if (result[0].ncoc) {
                  sendMail(conser, serv, servOpti, port, u.user);
                }
              });
            });
            mysql_query('select reci from wm_resp where cons = ?;', [result.insertId], function (err, resReci) {
              if (resReci.length > 0) {
                resReci.forEach(function (u) {
                  mysql_query('select ncon from wm_user where user = ?;', [u.reci], function (err, result) {
                    if (result[0].ncon) {
                      sendMail(conser, serv, servOpti, port, u.reci);
                    }
                  });
                });
              }
            });
          }
        });
    });
};

//获取未读数
module.exports.getConsUnread = function (userName, callback){
  mysql_query('SELECT COUNT(1) unreadCount FROM wm_consRead ta INNER JOIN wm_user tb ON ta.`user` = tb.`user` ' +
    'WHERE (tb.userAcco = ? OR (tb.mobi = ? AND tb.mobiBind = 1)) AND ta.readTime IS NULL;', [userName, userName],callback);
};

//列表数量
module.exports.getconssCount = function (userName, serv, servOpti, port, consStat, consTimeFrom,
                                    consTimeTo, unreadOnly, callback) {
  var param = [];
  var sql = 'select count(1) AS totalRows ' +
    'from wm_cons ta left join wm_serv tb on ta.serv = tb.serv ' +
    'left join wm_servOpti tc on ta.servOpti = tc.servOpti left join wm_port td on ta.port = td.port ' +
    'left join wm_resp te on ta.cons = te.cons and te.resper > 0 and te.respStat <> 60 and te.skip = 0 ' +
    'left join wm_user tg on ta.mngr = tg.user ' +
    'inner join ( select ta.cons, tb.user, tb.readTime ' +
    'from wm_cons ta inner join wm_consRead tb on ta.cons = tb.cons inner join wm_user tc on tb.user = tc.user ' +
    'where tc.userAcco = ? or (tc.mobi = ? and tc.mobiBind = 1) ' +
    'union select ta.cons, ta.conser, ta.consTime ' +
    'from wm_cons ta inner join wm_user tb on ta.conser = tb.user ' +
    'where tb.userAcco = ? or (tb.mobi = ? and tb.mobiBind = 1)) tf on ta.cons = tf.cons ' +
    'left join wm_comp ti on ta.comp = ti.comp left join wm_user tj on ta.conser = tj.user ' +
    'left join wm_VIP tk on (ta.conser = tk.user or (ta.comp <> 0 and ta.comp = tk.comp)) and ' +
    'tk.checked = 1 and now() >= tk.startTime and timestampDiff(DAY, now(), tk.endTime) >= 0 left join ( select cons, ' +
    'count(1) comm from wm_consComm group by cons ) tl on ta.cons = tl.cons where 1 = 1 ';
  param.push(userName);
  param.push(userName);
  param.push(userName);
  param.push(userName);
  if (serv) {
    sql += 'and ta.serv = ? ';
    param.push(serv);
  }
  if (servOpti) {
    sql += 'and ta.servOpti = ? ';
    param.push(servOpti);
  }
  if (port) {
    sql += 'and ta.port = ? ';
    param.push(port);
  }
  if (consTimeFrom) {
    sql += 'and ta.consTime >= ? ';
    param.push(consTimeFrom);
  }
  if (consTimeTo) {
    sql += 'and timestampDiff(DAY, ta.consTime, ?) >= 0 ';
    param.push(consTimeTo);
  }
  if (unreadOnly) {
    sql += 'and tf.readTime is null ';
  }
  if (consStat) {
    sql += 'and ta.consStat = ? ';
    param.push(consStat);
  }
  sql += ';';

  mysql_query(sql, param, callback);
};

//列表
module.exports.getconss = function (rowCount, pageIndex, userName, serv, servOpti, port, consStat, consTimeFrom,
                                    consTimeTo, unreadOnly, callback) {
  var param = [];
  var sql = 'select ta.cons, ta.comp, ifNull(ti.compAlia, tj.compAlia) compAlia, ta.conser, tj.userAcco conserAcco, ' +
    'tj.name conserName, ta.consTime, ta.serv, tb.servName, ta.servOpti, tc.name servOptiName, ta.port, td.portName, ' +
    'ta.mngr, tg.userAcco mngrAcco, tg.name mngrName, count(te.resper) respCount, ta.consStat, ta.expiDate, ' +
    'te.expiTime, te.lastShutTime, te.delayhours, ' +
    'tf.readTime, tk.checked consVip, tl.comm, ta.isGuar ' +
    'from wm_cons ta ' +
    'left join wm_serv tb on ta.serv = tb.serv ' +
    'left join wm_servOpti tc on ta.servOpti = tc.servOpti left join wm_port td on ta.port = td.port ' +
    'left join wm_resp te on ta.cons = te.cons and te.resper > 0 and te.respStat <> 60 and te.skip = 0 ' +
    'left join wm_user tg on ta.mngr = tg.user ' +
    'inner join ( select ta.cons, tb.user, tb.readTime ' +
    'from wm_cons ta inner join wm_consRead tb on ta.cons = tb.cons inner join wm_user tc on tb.user = tc.user ' +
    'where tc.userAcco = ? or (tc.mobi = ? and tc.mobiBind = 1) ' +
    'union select ta.cons, ta.conser, ta.consTime ' +
    'from wm_cons ta inner join wm_user tb on ta.conser = tb.user ' +
    'where tb.userAcco = ? or (tb.mobi = ? and tb.mobiBind = 1)) tf on ta.cons = tf.cons ' +
    'left join wm_comp ti on ta.comp = ti.comp left join wm_user tj on ta.conser = tj.user ' +
    'left join wm_VIP tk on (ta.conser = tk.user or (ta.comp <> 0 and ta.comp = tk.comp)) and ' +
    'tk.checked = 1 and now() >= tk.startTime and timestampDiff(DAY, now(), tk.endTime) >= 0 left join ( select cons, ' +
    'count(1) comm from wm_consComm group by cons ) tl on ta.cons = tl.cons where 1 = 1 ';
  param.push(userName);
  param.push(userName);
  param.push(userName);
  param.push(userName);
  if (serv) {
    sql += 'and ta.serv = ? ';
    param.push(serv);
  }
  if (servOpti) {
    sql += 'and ta.servOpti = ? ';
    param.push(servOpti);
  }
  if (port) {
    sql += 'and ta.port = ? ';
    param.push(port);
  }
  if (consTimeFrom) {
    sql += 'and ta.consTime >= ? ';
    param.push(consTimeFrom);
  }
  if (consTimeTo) {
    sql += 'and timestampDiff(DAY, ta.consTime, ?) >= 0 ';
    param.push(consTimeTo);
  }
  if (unreadOnly) {
    sql += 'and tf.readTime is null ';
  }
  if (consStat) {
    sql += 'and ta.consStat = ? ';
    param.push(consStat);
  }
  sql += 'group by ta.cons, ta.comp, ifNull(ti.compAlia, tj.compAlia), ta.conser, tj.userAcco, ' +
    'tj.name, ta.consTime, ta.serv, tb.servName, ta.servOpti, tc.name, ta.port, td.portName, ' +
    'ta.mngr, tg.userAcco, tg.name, ta.consStat, tf.readTime, tk.checked order by ta.cons desc ';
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
module.exports.getcons = function (cons, callback) {
  mysql_query('select ta.cons, ta.comp, ifNull(ti.compAlia, tj.compAlia) compAlia, ta.conser, tj.userAcco conserAcco, ' +
    'tj.name conserName, ta.consTime, ta.serv, tb.servName, ta.servOpti, tc.name servOptiName, ta.port, td.portName, ' +
    'ta.mngr, tg.userAcco mngrAcco, tg.name mngrName, count(te.resper) respCount, ta.consStat, ta.expiDate, ta.consMemo, ' +
    'ta.sendTo, ta.ccto, tk.checked consVip, ta.isGuar, tl.curr, tl.depo, tl.resTar, tl.reqTar, IfNull(ta.resp,0) resp, ' +
    'te.expiTime, te.lastShutTime, te.delayhours ' +
    'from wm_cons ta left join wm_serv tb on ta.serv = tb.serv ' +
    'left join wm_servOpti tc on ta.servOpti = tc.servOpti left join wm_port td on ta.port = td.port ' +
    'left join wm_resp te on ta.cons = te.cons and te.resper > 0 and te.respStat <> 60 and te.skip = 0 ' +
    'left join wm_user tg on ta.mngr = tg.user ' +
    'left join wm_comp ti on ta.comp = ti.comp left join wm_user tj on ta.conser = tj.user ' +
    'left join wm_VIP tk on (ta.conser = tk.user or (ta.comp <> 0 and ta.comp = tk.comp)) and tk.checked = 1 and ' +
    'now() >= tk.startTime and timestampDiff(DAY, now(), tk.endTime) >= 0 ' +
    'left join wm_servDisp tl on ta.cons = tl.cons ' +
    'where ta.cons = ?;', [cons], callback);
};

//上传（废弃）
module.exports.uploadFile = function (cons, fileName, callback) {
  mysql_query('update wm_cons set file = ? where cons = ?;', [fileName, cons], callback);
};

//关闭
module.exports.editState50 = function(cons, user, comp, callback) {
  mysql_query('SELECT cons, isGuar FROM wm_cons WHERE consStat = 10 AND cons = ? AND (conser = ? OR (comp = ? AND comp > 0));',
    [cons, user, comp],function (err, resCons) {
      if (resCons.length > 0){
        if (resCons[0].isGuar == 1){
          mysql_query('INSERT INTO wm_cabDepoDet (`user`, ID, billNo, cabType, curr, amount, balance, creatTime, labe) ' +
            'SELECT ta.conser, tb.servDisp, NULL, 7, tb.curr, tb.depo, IFNULL(tc.balance,0) + tb.depo, NOW(), \'求服务保函终止，定金退回\' ' +
            'FROM wm_cons ta ' +
            'INNER JOIN wm_servDisp tb on ta.cons = tb.cons ' +
            'LEFT JOIN v_balance tc ON tc.user = ta.conser AND tc.curr = tb.curr ' +
            'WHERE ta.cons = ?;',
            [resCons[0].cons],function (err, resInCons) {
              mysql_query('INSERT INTO wm_cabDepoDet (`user`, ID, billNo, cabType, curr, amount, balance, creatTime, labe) ' +
                'SELECT td.resper, ta.servDisp, NULL, 8, ta.curr, ta.depo, IFNULL(te.balance,0) + ta.depo, NOW(), \'回复服务保函终止，定金退回\' ' +
                'FROM wm_servDisp ta ' +
                'INNER JOIN wm_resp td ON td.cons = ta.cons  ' +
                'LEFT JOIN v_balance te ON te.user = td.resper AND te.curr = ta.curr ' +
                'WHERE ta.cons = ?;', [resCons[0].cons],function (err, resInResp) {
                mysql_query('UPDATE wm_cons SET consStat = 50 WHERE cons = ?;', [resCons[0].cons],function (err, resUpCons) {
                  mysql_query('UPDATE wm_resp SET respStat = 50 WHERE cons = ?;', [resCons[0].cons],function(err,resUpResp){
                    if (err){
                      callback(1,'操作异常')
                    }
                  })
                })
              })
            })
        }
        else {
          mysql_query('UPDATE wm_cons SET consStat = 50 WHERE cons = ?;', [resCons[0].cons],function (err, resUpCons) {
            mysql_query('UPDATE wm_resp SET respStat = 50 WHERE cons = ?;', [resCons[0].cons], function (err,resUpResp) {
              if (err){
                callback(1,'操作异常')
              }
            })
          })
        }
      }
      else {
        callback(1,'只有正常状态的咨询才可关闭！')
      }
    })
};

//撤销(退关)
module.exports.editState40 = function (cons, user, comp, callback) {
  mysql_query('UPDATE wm_cons ta INNER JOIN wm_resp tb ON ta.resp = tb.resp SET ta.consStat = 40, tb.respStat = 40 ' +
    'WHERE ta.cons = ? AND (ta.conser = ? OR (ta.comp = ? AND ta.comp > 0));',
    [cons, user, comp], callback);
};

//读
module.exports.read = function (userName, cons) {
  mysql_query('update wm_consRead ta inner join wm_user tb on ta.user = tb.user set ta.readTime = now() ' +
    'where ta.cons = ? AND (tb.userAcco = ? or (tb.mobi = ? and tb.mobiBind = 1));', [cons, userName, userName]);
};
