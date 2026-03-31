'use strict';

var mysql_query = require('../mysql/mysql_query');

//验证存在
module.exports.existsUser = function (userAcco, callback) {
	mysql_query('select 1 from wm_user where userAcco = ?;', [userAcco], callback);
};

//验证存在
module.exports.chkAdmiUser = function (userAcco, callback) {
	mysql_query('SELECT ta.`user`, ta.comp FROM wm_user ta LEFT JOIN wm_comp tb ON ta.comp = tb.comp ' +
		'WHERE (ta.`user` = tb.admi OR ta.comp = 0) AND (ta.userAcco = ? OR (ta.mobi = ? AND ta.mobiBind = 1));',
		[userAcco, userAcco], callback);
};

//创建用户
module.exports.newlUser = function (userAcco, password, indu, callback) {
	mysql_query('insert into wm_user (userAcco, password, comp, acti, indu, enab, adva, cont, prov, token, tokeLife, ' +
		'freiMngr, lastLogi, cons, enqu, repl, resp, nenq, nenf, nenc, nrpl, nrpf, nrpc, ncon, ncof, ncoc, nrsp, nrsf, ' +
		'nrsc, nawa, paym, cash) ' +
		'values (?, ?, 0, 0, ?, 1, 1, 1, 0, ?, 0, 0, now(), 1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1, 1); ',
		[userAcco, password, indu, ''], callback);
};

//创建员工
module.exports.newEmployee = function (userAcco, name, comp, posi, mobi, phon, fax, mail, addr, callback) {
	mysql_query('insert into wm_user (userAcco, name, comp, acti, enab, adva, cont, prov, token, tokeLife, leav, posi, ' +
    'mobi, phon, fax, mail, addr, freiMngr, lastLogi, cons, enqu, repl, resp, nenq, nenf, nenc, nrpl, nrpf, nrpc, ncon, ' +
    'ncof, ncoc, nrsp, nrsf, nrsc, nawa, paym, cash) ' +
    'values (?, ?, ?, 0, 1, 1, 1, 0, ?, 0, 0, ?, ?, ?, ?, ?, ?, 0, now(), 1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, ' +
    '0, 1, 1, 1);',
    [userAcco, name, comp, '', posi, mobi, phon, fax, mail, addr], callback);
};

//重新绑定
module.exports.newwxtoken = function (user, wxtoken) {
  mysql_query('insert into wm_wxtoken (user, wxtoken, createdate) ' +
    'values (?, ?, now() );',
    [user, wxtoken]);
};

//行数
module.exports.getUserCount = function (user, comp, acco, freiMngr, callback) {
  var param = [];
  var sql = 'select COUNT(ta.user) AS totalRows, SUM(IF(leav = 1,0,1)) staffNum from wm_user ta where 1 = 1 ';
  if (user) {
    sql += 'and ta.user = ? ';
    param.push(user);
  }
  if (comp) {
    sql += 'and ta.comp = ? ';
    param.push(comp);
  }
  if (acco) {
    sql += 'and (ta.userAcco = ? or (ta.mobi = ? and ta.mobiBind = 1)) ';
    param.push(acco);
    param.push(acco);
  }
  if (freiMngr) {
    sql += 'and ta.freiMngr = ? ';
    param.push(freiMngr);
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//列表
module.exports.getUsers = function (rowCount, pageIndex, user, comp, acco, freiMngr, callback) {
  var param = [];
  var sql = 'select ta.user, tb.admi, ta.userAcco, ta.name, ta.qq, ifnull(tb.compName, ta.compName) compName, ' +
    'ifnull(tb.compAlia, ta.compAlia) compAlia, ifNull(td.name, tc.name) induName, ' +
    'ifNull(tf.port, te.port) port, ifNull(tf.portName, te.portName) portName, ta.freiMngr, ' +
    'ifNull(tb.addr, ta.addr) addr, posi, ta.phon, ta.fax, mobi, mobiBind, mail, ta.enab, ' +
    'ifNull(tb.indu, ta.indu) indu, ifnull(ta.comp, 0) comp, leav, tk.checked userVip, tb.logo ' +
    'from wm_user ta ' +
    'left join wm_comp tb on ta.comp = tb.comp ' +
    'left join wm_indu tc on ta.indu = tc.indu ' +
    'left join wm_indu td on tb.indu = td.indu ' +
    'left join wm_port te on ta.port = te.port ' +
    'left join wm_port tf on tb.port = tf.port ' +
    'left join wm_VIP tk on (ta.user = tk.user or (ta.comp and ta.comp = tk.comp)) and tk.checked = 1 and now() >= tk.startTime ' +
    'and timestampDiff(DAY, now(), tk.endTime) >= 0 ' +
    'where 1 = 1 ';
  if (user) {
    sql += 'and ta.user = ? ';
    param.push(user);
  }
  if (comp) {
    sql += 'and ta.comp = ? ';
    param.push(comp);
  }
  if (acco) {
    sql += 'and (ta.userAcco = ? or (ta.mobi = ? and ta.mobiBind = 1)) ';
    param.push(acco);
    param.push(acco);
  }
  if (freiMngr) {
    sql += 'and ta.freiMngr = ? ';
    param.push(freiMngr);
  }
  if (rowCount) {
    sql += 'limit ?, ? ';
    param.push((pageIndex - 1) * rowCount);
    param.push(parseInt(rowCount));
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//用户详情
module.exports.getUser = function (user, callback) {
  mysql_query('select ta.user, tb.admi, ifNull(tg.userAcco,ta.userAcco) admiAcco, ta.userAcco, ta.name, ta.qq, ' +
    'ifnull(tb.compName, ta.compName) compName, ifnull(tb.compAlia, ta.compAlia) compAlia, ' +
    'ifNull(td.name, tc.name) induName, ifNull(tf.port, te.port) port, ifNull(tf.portName, te.portName) portName, ' +
    'ta.freiMngr, ifNull(tb.addr, ta.addr) addr, ta.posi, ta.phon, ta.fax, ta.mobi, ta.mobiBind, ta.mail, ta.enab, ' +
    'ifNull(tb.indu, ta.indu) indu, ifnull(ta.comp, 0) comp, ta.leav, tk.checked userVip,' +
    'ta.nenq, ta.nenf, ta.nenc, ta.nrpl, ta.nrpf, ta.nrpc, ta.ncon, ta.ncof, ta.ncoc, ta.nrsp, ' +
    'ta.nrsf, ta.nrsc, ta.nawa, case when ifNull(tb.guarPrivTo, ta.guarPrivTo) >= now() then 1 else 0 end guarPriv, ' +
    'ifNull(tb.maxMarg, ta.maxMarg) maxMarg, ifNull(tb.maxMargUsd, ta.maxMargUsd) maxMargUsd, ' +
    'ifNull(tb.depositEnab, ta.depositEnab) depositEnab, ' +
    'IF(now() >= ifNull(tb.contFrom, ta.contFrom) and DATEDIFF(now(),ifNull(tb.contTo, ta.contTo))<= 0,1,0) viewCont, ' +
    'ifNull(tb.pushAdva, ta.pushAdva) pushAdva, ifNull(tb.pushCont, ta.pushCont) pushCont, ' +
    'ifNull(tb.logo, ta.logo) logo, ifNull(tb.warn, ta.warn) warn, ifNull(tb.certNo, ta.certNo) certNo ' +
    'from wm_user ta ' +
    'left join wm_comp tb on ta.comp = tb.comp ' +
    'left join wm_indu tc on ta.indu = tc.indu ' +
    'left join wm_indu td on tb.indu = td.indu ' +
    'left join wm_port te on ta.port = te.port ' +
    'left join wm_port tf on tb.port = tf.port ' +
    'left join wm_user tg on tb.admi = tg.user ' +
    'left join wm_VIP tk on (ta.user = tk.user or (ta.comp > 0 and ta.comp = tk.comp)) and tk.checked = 1 ' +
    'and now() >= tk.startTime and timestampDiff(DAY, now(), tk.endTime) >= 0 ' +
    'AND tk.memb IN (select max(memb) memb  from wm_VIP where DATEDIFF(NOW(),startTime) >=0 and DATEDIFF(NOW(),endTime) <=0 and checked = 1 GROUP BY comp ) ' +
    'where ta.user = ?; ', [user], callback);
};

//获取用户ID
module.exports.getUserId = function (userAcco, callback) {
  mysql_query('select user from wm_user where userAcco = ? or (mobi = ? and mobiBind = 1);', [userAcco, userAcco], callback);
};

//获取用户权限
module.exports.getUserPriv = function (user, callback) {
  mysql_query('select ifNull(td.admi, 0) admi, ta.adva, ta.cont, ta.prov, ta.paym, ta.cash ' +
    'from wm_user ta ' +
    'left join wm_comp td on ta.comp = td.comp and ta.user = td.admi ' +
    'where ta.user = ?;', [user], callback);
};

//修改用户权限
module.exports.setUserPriv = function (user, comp, name, posi, phon, fax, mail, adva, cont, prov, paym, cash, freiMngr, callback) {
  mysql_query('update wm_user set name = ?, posi = ?, phon = ?, fax = ?, mail = ?,  adva = ?, cont = ?, prov = ?, ' +
    'paym = ?, cash = ?, freiMngr = ? where user = ? and comp = ? and comp > 0;',
    [name, posi, phon, fax, mail, adva, cont, prov, paym, cash, freiMngr, user, comp], callback);
};

//创建激活码
module.exports.sendActiveMail = function (userAcco, actiCode, callback) {
  mysql_query('update wm_user set actiCode = ? where userAcco = ? and acti = 0;', [actiCode, userAcco], callback);
};

//激活
module.exports.active = function (userName, actiCode, callback) {
  mysql_query('update wm_user set acti = 1 where userAcco = ? and actiCode = ? and enab = 1;', [userName, actiCode], callback);
};

//初始化密码
module.exports.initPassword = function (userName, password, callback) {
  mysql_query('update wm_user set password = ? where userAcco = ? and password is null;', [password, userName], callback);
};

//忘记密码，创建重置码
module.exports.forgetPassword = function (userName, resCode, callback) {
  mysql_query('update wm_user set resCode = ?, resLife = now() + interval 1 DAY + 0 ' +
    'where userAcco = ? or (mobi = ? and mobiBind = 1);', [resCode, userName, userName], callback);
};

//重置密码
module.exports.resetPassword = function (userName, newPass, resCode, callback) {
  mysql_query('update wm_user set password = ? where (userAcco = ? or (mobi = ? and mobiBind = 1)) ' +
    'and resCode = ? and now() + 0 <= resLife and enab = 1;', [newPass, userName, userName, resCode], callback);
};

//修改密码
module.exports.changePassword = function (userName, oldPass, newPass, callback) {
  mysql_query('update wm_user set password = ? where (userAcco = ? or (mobi = ? and mobiBind = 1)) and password = ?;', [
    newPass, userName, userName, oldPass
  ], callback);
};

//登录
module.exports.login = function (userName, token, password, callback) {
  mysql_query('update wm_user set token = ?, tokeLife = now() + interval 1 hour + 0, logiOn = now() ' +
    'where (userAcco = ? or (mobi = ? and mobiBind = 1)) and password = ? and acti = 1 and enab = 1;', [
      token, userName, userName, password
  ], callback);
};

//退出
module.exports.logout = function (userName, callback) {
  mysql_query('update wm_user set token = ?, tokeLife = 0, lastLogi = now() ' +
    'where userAcco = ? or (mobi = ? and mobiBind = 1);', ['', userName, userName], callback);
};

//验证手机绑定
module.exports.checkBind = function (user, mobi, callback) {
  mysql_query('select user from wm_user where mobi = ? and mobiBind = 1 and user <> ?;', [mobi, user], callback);
};

//修改用户
module.exports.editUser = function (user, name, compName, compAlia, indu, addr, posi, phon, fax, mobi, mobiBind, qq,
  mail, port, callback) {
  mysql_query('update wm_user set name = ?, compName = ?, compAlia= ?, indu = ?, addr = ?, posi = ?, phon = ?, ' +
    'fax = ?, mobi = ?, mobiBind = ?, qq = ?, mail = ?, port = ? where user = ?;',
    [name, compName, compAlia, indu, addr, posi, phon, fax, mobi, parseInt(mobiBind), qq, mail,
    port, user], callback);
};

//修改用户信息
module.exports.editUserMsg = function (user, nenq, nenf, nenc, nrpl, nrpf, nrpc, ncon, ncof, ncoc, nrsp, nrsf, nrsc, nawa, callback) {
  mysql_query('update wm_user set nenq = ?, nenf = ?, nenc = ?, nrpl = ?, nrpf = ?, nrpc = ?, ncon = ?, ncof = ?, ncoc = ?, ' +
    'nrsp = ?, nrsf = ?, nrsc = ?, nawa = ? where user = ?;',
    [nenq, nenf, nenc, nrpl, nrpf, nrpc, ncon, ncof, ncoc, nrsp, nrsf, nrsc, nawa, user], callback);
};

//离职
module.exports.leave = function (user, callback) {
  mysql_query('update wm_user set leav = 1 where user = ?;', [user], callback);
};

//验证token
module.exports.getToken = function (userName, callback) {
	console.log('userName1='+userName);
  mysql_query('select ta.token, ta.tokeLife, now() + 0 currTime, ta.`user`, ta.userAcco, ta.comp, if(ta.`user` = tb.admi, 1, 0) isAdmi ' +
    'from wm_user ta left join wm_comp tb on ta.comp = tb.comp where ta.userAcco = ? or (ta.mobi = ? and ta.mobiBind = 1);',
    [userName, userName], callback);
};


//更新token
module.exports.relayToken = function (userName, token, callback) {
  mysql_query('update wm_user set tokeLife = now() + interval 1 hour + 0 ' +
    'where (userAcco = ? or (mobi = ? and mobiBind = 1)) and token = ?;', [userName, userName, token], callback);
};

//验证微信登录
module.exports.getwxToken = function (userName, wxtoken, callback) {
	console.log('userName2='+userName);
	console.log('wxtoken2='+wxtoken);
  mysql_query('select ta.`user`, ta.userAcco, ta.comp, if(ta.`user` = tb.admi, 1, 0) isAdmi from wm_user ta ' +
    'left join wm_comp tb on ta.comp = tb.comp where ta.userAcco = ? AND ta.wxtoken = ?;', [userName, wxtoken], callback);
};

//登录验证
module.exports.checkToken = function (userName, token, wxtoken, callback) {
//	console.log('userName='+userName);
//	console.log('token='+token);
//	console.log('wxtoken='+wxtoken);
  if(token){
    if (userName) {//web用户验证
      module.exports.getToken(userName, function (err, result) {
        if ((!err) && result.length > 0 && result[0].token == token && result[0].tokeLife >= result[0].currTime) {
          module.exports.relayToken(userName, token, function () {
          });
          callback(true, {user:result[0].user, userName:result[0].userAcco, comp:result[0].comp, isAdmi:result[0].isAdmi, platUser:result[0].platUser});
        } else {
          callback(false);
        }
      });
    }
    else {
      callback(false);
    }
  }
  else if (wxtoken){
    if(userName){//微信用户验证
      module.exports.getwxToken(userName, wxtoken, function (err, result) {
        if ((!err) && result.length > 0) {
          callback(true, {user:result[0].user, userName:result[0].userAcco, comp:result[0].comp, isAdmi:result[0].isAdmi});
        } else {
          callback(false);
        }
      });
    }
    else {
      callback(false);
    }
  }
  else {
    callback(false);
  }
};

//获取权限
module.exports.getUserSystPriv = function (user, callback) {
	console.log('user='+user);
	console.log('select cons, enqu, repl, resp from wm_user where user = ?;');
  mysql_query('select cons, enqu, repl, resp from wm_user where user = ?;', [user], callback);
};

//创建远程登录key
module.exports.newRkey = function (acco, rkey, callback) {
  mysql_query('select user from wm_user where userAcco = ?;', [acco], function(err, result) {
    if (err) {
      callback(err);
    }
    else {
      if (result.length) {
        mysql_query('update wm_user set rkey = ?, rkeyLife = now() + interval 2 hour + 0 ' +
          'where userAcco = ?;', [rkey, acco], callback);
      }
      else {
        mysql_query('insert into wm_user (userAcco, rkey, rkeyLife) values (?, ?, now() + interval 2 hour + 0);', [
          acco, rkey
        ], callback);
      }
    }
  });
};

//远程登录
module.exports.rLogin = function (acco, token, rkey, callback) {
  mysql_query('update wm_user set token = ?, tokeLife = now() + interval 1 hour + 0, logiOn = now() ' +
    'where userAcco = ? and rkey = ? and rkeyLife >= now() + 0;', [
    token, acco, rkey
  ], callback);
};

//验证微信是否绑定
module.exports.getwxBind = function (wxtoken, callback) {
  mysql_query('select ta.`user`, ta.userAcco, ta.comp, if(ta.`user` = tb.admi, 1, 0) isAdmi from wm_user ta ' +
    'left join wm_comp tb on ta.comp = tb.comp where wxtoken = ?;', [wxtoken], callback);
};

//绑定微信
module.exports.bindwx = function (userName, wxtoken, password, callback) {
  mysql_query('update wm_user set wxtoken = ? where (userAcco = ? or (mobi = ? and mobiBind = 1)) and password = ? and ' +
    'acti = 1 and enab = 1;', [wxtoken, userName, userName, password], callback);
};

//解绑微信
module.exports.unbindwx = function (wxtoken, callback) {
  mysql_query('update wm_user set wxtoken = null where wxtoken = ?;', [wxtoken], callback);
};

//列表2
module.exports.getUsers2 = function (rowCount, pageIndex, user, comp, acco, freiMngr, callback) {
  var param = [];
  var sql = 'select ta.user, ta.admi, ta.userAcco, ta.name, ta.qq, ta.compName, ' +
    'ta.compAlia, ta.indu, tb.name, ta.port, tc.portName, ta.freiMngr, ' +
    'ta.addr, posi, ta.phon, ta.fax, ta.mobi, ta.mobiBind, ta.mail, ta.enab, ' +
    'ta.comp, ta.leav, tk.checked userVip, ta.logo ' +
    'from v_user ta ' +
    'left join wm_indu tb on ta.indu = tb.indu ' +
    'left join wm_port tc on ta.port = tc.port ' +
    'left join wm_VIP tk on (ta.user = tk.user or (ta.comp and ta.comp = tk.comp)) and tk.checked = 1 and now() >= tk.startTime ' +
    'and timestampDiff(DAY, now(), tk.endTime) >= 0 ' +
    'where 1 = 1';

  if (user) {
    sql += 'and ta.user = ? ';
    param.push(user);
  }
  if (comp) {
    sql += 'and ta.comp = ? ';
    param.push(comp);
  }
  if (acco) {
    sql += 'and (ta.userAcco = ? or (ta.mobi = ? and ta.mobiBind = 1)) ';
    param.push(acco);
    param.push(acco);
  }
  if (freiMngr) {
    sql += 'and ta.freiMngr = ? ';
    param.push(freiMngr);
  }
  if (rowCount) {
    sql += 'limit ?, ? ';
    param.push((pageIndex - 1) * rowCount);
    param.push(parseInt(rowCount));
  }
  sql += ';';
  mysql_query(sql, param, callback);
};

//查找微信openid
module.exports.getwxTokenByuser = function (user, callback) {
  mysql_query('select wxtoken from wm_user ta where user = ?', [user], callback);
};