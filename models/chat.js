'use strict';

var mysql_query = require('../mysql/mysql_query');

var Sendgetlink = function (groupid, userid, nickname, avatar, callback) {  
	const options = {
		method: 'POST',
		//url: 'http://im.codefire.cn/api/group/getlink',
		url: 'http://creatlink.wumaobang.com/api/group/getlink',
		headers: {
			token: '7543dcbd40e31922a8deeefe4b4dac2c',
			'content-type': 'multipart/form-data'
		},
		formData: {group_id: groupid, uid: userid, nickname: nickname, avatar: avatar}  
	};
	request(options, callback);	
};

//列表
module.exports.getChats = function(senduser,EType,ID, callback) {
	var param = [];
	console.log('senduser='+senduser);
	console.log('EType1='+EType);
	console.log('ID1='+ID);
	var sql = 'SELECT ta.chat, ta.senduser,ta.EType,ta.ID,ta.Message,ta.createtime,ts.compAlia, ts.name, ts.VIPType, ts.headlogostr, '+ 
		'concat(tl.portName,\'/\',tl.chsName) enquerportName, tu.name enquerinduName ' +  
		'FROM wm_chat ta '+
		'LEFT JOIN v_user ts ON ta.senduser = ts.user '+
		'left join wm_port tl on ts.port = tl.port ' +
		'left join wm_indu tu on ts.indu = tu.indu ' +   					
		'WHERE 1=1 ';
	if (senduser) {
		sql += 'and ta.senduser = ? ';
		param.push(senduser);
	}
	if (EType) {
		sql += 'and ta.EType = ? ';
		param.push(EType);
	} 
	if (ID) {
		sql += 'and ta.ID = ? ';
		param.push(ID);
	} 
	sql += 'ORDER BY ta.chat;';
	console.log(sql);
	mysql_query(sql, param, callback);
};

module.exports.getChatSDayList = function(user, callback) {
	var param = [];
	var sql = 'SELECT  tb.oneByone ID, 0 as otherID, tb.lastuser, \'ONE\' EType, IFNull(tb.enquTime,\'\') createtime, IFNull(tb.updatetime,\'\') updatetime, IFNULL(tun.unread,0) unread, '+
	'tb.serv, tb.servOpti, tb.depaPort, tb.destPort, tb.port, IFNull(tb.groupid,0) groupid, IFNull(tb.groupname,\'\') groupname, '+ 
	'IF(te.servType=1 OR te.servType=3,tyb.ISUser,tyf.ISUser) ISUser, IF(te.servType=1 OR te.servType=3,tyb.ISEV,tyf.ISEV) ISEV, '+
	'CONCAT(te.servName,\'-\',IFNull(tg.portName, \'\'),\'-\', IFNull(th.portName, \'\'),\'-\',IFNull(tf.name,\'\'),\'-\',IFNull(ti.portName, \'\') ) content, '+
	'tb.repler, tb.enquer, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
	'case when tb.enquer=? then tb.repler when tb.repler=? then tb.enquer else 0 end otheruser, '+
	'case when tb.enquer=? then td.VIPType when tb.repler=? then tc.VIPType else 0 end otherVIPType, '+
	'case when tb.enquer=? then td.compName when tb.repler=? then tc.compName else 0 end otherusercompName, '+
	'case when tb.enquer=? then td.video when tb.repler=? then tc.video else 0 end otheruservideo, '+
	'case when tb.enquer=? then td.information when tb.repler=? then tc.information else 0 end otheruserinformation, '+
	'case when tb.enquer=? then td.advinfo when tb.repler=? then tc.advinfo else 0 end otheruseradvinfo, '+
	'case when tb.enquer=? then td.mobi when tb.repler=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
	'case when tb.enquer=? then td.balance when tb.repler=? then tc.balance else 0 end otherbalance '+
	'from wm_oneByone tb '+
	'LEFT JOIN v_user tc on tb.enquer = tc.user ' +
	'LEFT JOIN v_user td on tb.repler = td.user ' +
	'LEFT JOIN wm_serv te on te.serv = tb.serv ' +
	'LEFT JOIN wm_servOpti tf on tb.servOpti = tf.servOpti ' +
	'LEFT JOIN wm_port tg on tb.depaPort = tg.port ' +
	'LEFT JOIN wm_port th on tb.destPort = th.port ' +
	'LEFT JOIN wm_port ti on tb.port = ti.port ' +
	'LEFT JOIN v_userByB tyb on tyb.user = ? ' +
	'LEFT JOIN v_userByF tyf on tyf.user = ? ' +
	'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (tb.repler=tfol.followeduser OR tb.enquer=tfol.followeduser) AND tfol.groupEnble=1 '+
	'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'ONE\' group by ID) tun ON tun.ID = tb.oneByone '+
	'LEFT JOIN wm_platUser tp on tb.platUseruserAcco = tp.userAcco '+
	'WHERE (tb.enquer = ? OR tb.repler = ?) AND datediff(Now(),tb.updatetime)<=3 AND tb.groupEnble=1 '+
	'UNION '+
	'SELECT ta.advantagechat ID, ta.advantage otherID, ta.lastuser, \'YJ\' EType, IFNull(ta.createtime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, IFNULL(tun.unread,0) unread, '+
	'ta.serv, 0 servOpti, ta.depaPort, ta.destPort, 0 port, IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, tyb.ISUser, tyb.ISEV, '+ 
	'CONCAT(te.servName, \'-\', tf.portName, \'-\', th.portName ) content, '+
	'tb.`user` repler, ta.`user` enquer, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
	'case when tb.user=? then ta.user when ta.user=? then tb.user else 0 end otheruser, '+
	'case when tb.user=? then td.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
	'case when tb.user=? then td.compName when ta.user=? then tc.compName else \'\' end otherusercompName, '+
	'case when tb.user=? then td.video when ta.user=? then tc.video else \'\' end otheruservideo, '+
	'case when tb.user=? then td.information when ta.user=? then tc.information else \'\' end otheruserinformation, '+
	'case when tb.user=? then td.advinfo when ta.user=? then tc.advinfo else \'\' end otheruseradvinfo, '+
	'case when tb.user=? then td.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
	'case when tb.user=? then td.balance when ta.user=? then tc.balance else 0 end otherbalance '+
	'FROM wm_advantagechat ta '+
	'LEFT JOIN wm_advantage tb on ta.advantage = tb.advantage '+
	'LEFT JOIN v_user tc on tb.user = tc.user ' +
	'LEFT JOIN v_user td on ta.user = td.user ' +
	'LEFT JOIN wm_serv te on te.serv = tb.serv ' +
	'LEFT JOIN wm_port tf on ta.depaPort = tf.port ' +
	'LEFT JOIN wm_port th on ta.destPort = th.port ' +
	'LEFT JOIN v_userByB tyb on tyb.user = ? ' +
	'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR tb.user=tfol.followeduser) AND tfol.groupEnble=1 '+
	'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'YJ\' group by ID) tun ON tun.ID = ta.advantagechat '+
	'LEFT JOIN wm_platUser tp ON tc.BBplatUser = tp.platUser '+
	'WHERE (ta.user = ? OR tb.user = ?) and (datediff(Now(),ta.updatetime)<=3) AND ta.groupEnble=1 '+
	'UNION '+
	'SELECT ta.contchat ID, ta.cont otherID, ta.lastuser, \'FW\' EType, IFNull(ta.createtime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, IFNULL(tun.unread,0) unread, '+ 
	'tb.serv, tb.servOpti, 0 depaPort, 0 destPort, tb.port, IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, tyf.ISUser, tyf.ISEV,  '+ 
	'CONCAT(te.servName, \'-\', tf.name, \'-\', tg.portName) content, '+
	'tb.`user` repler, ta.`user` enquer, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
	'case when tb.user=? then ta.user when ta.user=? then tb.user else 0 end otheruser, '+
	'case when tb.user=? then td.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
	'case when tb.user=? then td.compName when ta.user=? then tc.compName else \'\' end otherusercompName, '+
	'case when tb.user=? then td.video when ta.user=? then tc.video else \'\' end otheruservideo, '+
	'case when tb.user=? then td.information when ta.user=? then tc.information else \'\' end otheruserinformation, '+
	'case when tb.user=? then td.advinfo when ta.user=? then tc.advinfo else \'\' end otheruseradvinfo, '+
	'case when tb.user=? then td.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
	'case when tb.user=? then td.balance when ta.user=? then tc.balance else 0 end otherbalance '+
	'FROM wm_contchat ta '+
	'LEFT JOIN wm_cont tb on ta.cont = tb.cont '+
	'LEFT JOIN v_user tc on tb.user = tc.user ' +
	'LEFT JOIN v_user td on ta.user = td.user ' +
	'LEFT JOIN wm_serv te on te.serv = tb.serv ' +
	'LEFT JOIN wm_servOpti tf on tb.servOpti = tf.servOpti ' +
	'LEFT JOIN wm_port tg on tb.port = tg.port ' +
	'LEFT JOIN v_userByF tyf on tyf.user = ? ' +
	'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR tb.user=tfol.followeduser) AND tfol.groupEnble=1 '+
	'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'FW\' group by ID) tun ON tun.ID = ta.contchat '+
	'LEFT JOIN wm_platUser tp ON tc.BBplatUser = tp.platUser '+
	'WHERE (ta.user = ? OR tb.user = ?) and (datediff(Now(),ta.updatetime)<=3 ) AND ta.groupEnble=1 ' +	
	'UNION '+
	'SELECT ta.userchat ID, ta.user otherID, ta.lastuser, \'VIP\' EType, IFNull(ta.createtime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, IFNULL(tun.unread,0) unread, '+ 
	'0 serv, 0 servOpti, 0 depaPort, 0 destPort, 0 port, IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, tyv.ISUser, tyv.ISEV,  '+ 
	'CONCAT(tf.name, \'-\', tg.portName) content, '+
	'ta.`user` repler, ta.linkuser enquer, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
	'case when ta.linkuser=? then ta.user when ta.user=? then ta.linkuser else 0 end otheruser, '+
	'case when ta.linkuser=? then tb.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
	'case when ta.linkuser=? then tb.compName when ta.user=? then tc.compName else \'\' end otherusercompName, '+
	'case when ta.linkuser=? then tb.video when ta.user=? then tc.video else \'\' end otheruservideo, '+
	'case when ta.linkuser=? then tb.information when ta.user=? then tc.information else \'\' end otheruserinformation, '+
	'case when ta.linkuser=? then tb.advinfo when ta.user=? then tc.advinfo else \'\' end otheruseradvinfo, '+
	'case when ta.linkuser=? then tb.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
	'case when ta.linkuser=? then tb.balance when ta.user=? then tc.balance else 0 end otherbalance '+
	'FROM wm_userchat ta '+
	'LEFT JOIN v_user tb on ta.user = tb.user '+
	'LEFT JOIN v_user tc on ta.linkuser = tc.user ' +
	'LEFT JOIN wm_indu tf ON tb.indu = tf.indu '+
	'LEFT JOIN wm_port tg on tb.port = tg.port ' +	
	'LEFT JOIN v_userByV tyv on tyv.user = ? ' +
	'LEFT JOIN wm_SysRemark tl ON tl.code = \'CH\' '+
	'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR ta.linkuser=tfol.followeduser) AND tfol.groupEnble=1 '+
	'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'VIP\' group by ID) tun ON tun.ID = ta.userchat '+
	'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsBBVip=1 Limit 1) tp ON 1=1 '+
	'WHERE (ta.linkuser = ? OR ta.user = ?) and (datediff(Now(),ta.updatetime)<=3 ) AND ta.groupEnble=1 ' +
	'UNION '+
	'SELECT ta.spotgoodschat ID, ta.spotgoods otherID, ta.lastuser, \'SP\' EType, IFNull(ta.createtime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, IFNULL(tun.unread,0) unread, '+
	'0 serv, 0 servOpti, 0 depaPort, 0 destPort, 0 port, IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, tyb.ISUser, tyb.ISEV, '+
	'tb.theme content, tb.resUser repler, ta.`user` enquer, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
	'case when tb.resUser=? then ta.user when ta.user=? then tb.resUser else 0 end otheruser, '+
	'case when tb.resUser=? then td.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
	'case when tb.resUser=? then td.compName when ta.user=? then tc.compName else \'\' end otherusercompName, '+
	'case when tb.resUser=? then td.video when ta.user=? then tc.video else \'\' end otheruservideo, '+
	'case when tb.resUser=? then td.information when ta.user=? then tc.information else \'\' end otheruserinformation, '+
	'case when tb.resUser=? then td.advinfo when ta.user=? then tc.advinfo else \'\' end otheruseradvinfo, '+
	'case when tb.resUser=? then td.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
	'case when tb.resUser=? then td.balance when ta.user=? then tc.balance else 0 end otherbalance '+
	'FROM wm_spotgoodschat ta '+
	'LEFT JOIN wm_spotgoods tb on ta.spotgoods = tb.spotgoods '+
	'left join v_user tc on tb.resUser = tc.user ' +
	'left join v_user td on ta.user = td.user ' +
	'LEFT JOIN v_userByB tyb on tyb.user = ? ' +
	'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR tb.resUser=tfol.followeduser) AND tfol.groupEnble=1 '+
	'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'SP\' group by ID) tun ON tun.ID = ta.spotgoodschat '+
	'left join wm_platUser tp on tb.platUseruserAcco = tp.userAcco '+
	'WHERE (ta.user = ? OR tb.resUser = ?) and (datediff(Now(),ta.updatetime)<=3 ) AND ta.groupEnble=1 '+	
	'UNION '+
	'SELECT ta.cususerchat ID, ta.user otherID, ta.lastuser, \'CUS\' EType, IFNull(ta.createtime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, IFNULL(tun.unread,0) unread, '+ 
	'ta.serv, 0 servOpti, ta.depaPort, ta.destPort, 0 port, IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, tyb.ISUser, tyb.ISEV, '+
	'CONCAT(tse.servName, \'-\',ifNull(td.portName, td1.lineName) , \'-\', ifNull(te.portName, te1.lineName) ) content, '+
	'ta.`user` repler, ta.linkuser enquer, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
	'case when ta.linkuser=? then ta.user when ta.user=? then ta.linkuser else 0 end otheruser, '+
	'case when ta.linkuser=? then tb.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
	'case when ta.linkuser=? then tb.compName when ta.user=? then tc.compName else \'\' end otherusercompName, '+
	'case when ta.linkuser=? then tb.video when ta.user=? then tc.video else \'\' end otheruservideo, '+
	'case when ta.linkuser=? then tb.information when ta.user=? then tc.information else \'\' end otheruserinformation, '+
	'case when ta.linkuser=? then tb.advinfo when ta.user=? then tc.advinfo else \'\' end otheruseradvinfo, '+
	'case when ta.linkuser=? then tb.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
	'case when ta.linkuser=? then tb.balance when ta.user=? then tc.balance else 0 end otherbalance '+
	'FROM wm_cususerchat ta '+
	'LEFT JOIN v_user tb on ta.user = tb.user '+
	'LEFT JOIN v_user tc on ta.linkuser = tc.user ' +
	'LEFT JOIN wm_serv tse on tse.serv = ta.serv ' +
	'LEFT JOIN wm_line AS td1 ON ta.depaLine = td1.line ' +
	'LEFT JOIN wm_port AS td ON ta.depaPort = td.`port` ' +
	'LEFT JOIN wm_line AS te1 ON ta.destLine = te1.line ' +
	'LEFT JOIN wm_port AS te ON ta.destPort = te.`port` ' +
	'LEFT JOIN v_userByB tyb on tyb.user = ? ' +
	'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR ta.linkuser=tfol.followeduser) AND tfol.groupEnble=1 '+
	'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'CUS\' group by ID) tun ON tun.ID = ta.cususerchat '+
	'LEFT JOIN wm_platUser tp ON tc.BBplatUser = tp.platUser '+
	'WHERE (ta.linkuser = ? OR ta.user = ?) and (datediff(Now(),ta.updatetime)<=3 ) AND ta.groupEnble=1 ' +	
	'UNION '+
	'SELECT ta.marketchat ID, ta.market otherID, ta.lastuser, \'JS\' EType, IFNull(ta.createtime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, IFNULL(tun.unread,0) unread, '+
	'0 serv, 0 servOpti, 0 depaPort, 0 destPort, 0 port, IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, tyb.ISUser, tyb.ISEV, '+
	'tb.theme content, tb.resUser repler, ta.`user` enquer, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
	'case when tb.resUser=? then ta.user when ta.user=? then tb.resUser else 0 end otheruser, '+
	'case when tb.resUser=? then td.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
	'case when tb.resUser=? then td.compName when ta.user=? then tc.compName else \'\' end otherusercompName, '+
	'case when tb.resUser=? then td.video when ta.user=? then tc.video else \'\' end otheruservideo, '+
	'case when tb.resUser=? then td.information when ta.user=? then tc.information else \'\' end otheruserinformation, '+
	'case when tb.resUser=? then td.advinfo when ta.user=? then tc.advinfo else \'\' end otheruseradvinfo, '+
	'case when tb.resUser=? then td.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
	'case when tb.resUser=? then td.balance when ta.user=? then tc.balance else 0 end otherbalance '+
	'FROM wm_marketchat ta '+
	'LEFT JOIN wm_market tb on ta.market = tb.market '+
	'LEFT JOIN v_user tc on tb.resUser = tc.user ' +
	'LEFT JOIN v_user td on ta.user = td.user ' +
	'LEFT JOIN v_userByB tyb on tyb.user = ? ' +
	'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR tb.resUser=tfol.followeduser) AND tfol.groupEnble=1 '+
	'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'SP\' group by ID) tun ON tun.ID = ta.marketchat '+
	'LEFT JOIN wm_platUser tp ON tc.BBplatUser = tp.platUser '+
	'WHERE (ta.user = ? OR tb.resUser = ?) and (datediff(Now(),ta.updatetime)<=3 ) AND ta.groupEnble=1 '+		
	'UNION '+
	'SELECT ta.selfrepl ID, ta.selfenqu otherID, ta.lastuser, \'SEN\' EType, IFNull(ta.createtime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, IFNULL(tun.unread,0) unread, '+
	'tb.serv, 0 servOpti, tb.depaPort, tb.destPort, 0 port, IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, tyb.ISUser, tyb.ISEV, '+ 
	'CONCAT(te.servName, \'-\', tf.portName, \'-\', th.portName ) content, '+
	'ta.`user` repler, tb.enquer, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
	'case when tb.enquer=? then ta.user when ta.user=? then tb.enquer else 0 end otheruser, '+
	'case when tb.enquer=? then td.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
	'case when tb.enquer=? then td.compName when ta.user=? then tc.compName else \'\' end otherusercompName, '+
	'case when tb.enquer=? then td.video when ta.user=? then tc.video else \'\' end otheruservideo, '+
	'case when tb.enquer=? then td.information when ta.user=? then tc.information else \'\' end otheruserinformation, '+
	'case when tb.enquer=? then td.advinfo when ta.user=? then tc.advinfo else \'\' end otheruseradvinfo, '+
	'case when tb.enquer=? then td.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
	'case when tb.enquer=? then td.balance when ta.user=? then tc.balance else 0 end otherbalance '+
	'FROM wm_selfrepl ta '+
	'LEFT JOIN wm_selfenqu tb on ta.selfenqu = tb.selfenqu '+
	'LEFT JOIN v_user tc on tb.enquer = tc.user ' +
	'LEFT JOIN v_user td on ta.user = td.user ' +
	'LEFT JOIN wm_serv te on te.serv = tb.serv ' +
	'LEFT JOIN wm_port tf on tb.depaPort = tf.port ' +
	'LEFT JOIN wm_port th on tb.destPort = th.port ' +
	'LEFT JOIN v_userByB tyb on tyb.user = ? ' +
	'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR tb.enquer=tfol.followeduser) AND tfol.groupEnble=1 '+
	'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'SEN\' group by ID) tun ON tun.ID = ta.selfrepl '+
	'LEFT JOIN wm_platUser tp ON tc.BBplatUser = tp.platUser '+
	'WHERE (ta.user = ? OR tb.enquer = ?) and (datediff(Now(),ta.updatetime)<=3) AND ta.groupEnble=1 '+
	
	'order by updatetime desc;';	

	param.push(user,user,user,user,user,user,user,user,user,user,user,user,user,user,user, 
				user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
				user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
				user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
				user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
				user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
				user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
				user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
				user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
				user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
				user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
				user,user,user,user);
	mysql_query(sql, param, callback);
}

module.exports.getChatOneList = function(user, callback) {
	var param = [];
	var sql = 'SELECT \'ONE\' EType, tb.oneByone ID, tb.lastuser, tb.enquer, tc.name enquerName, tb.repler, td.name replerName,  '+
	'tb.serv, te.servType, te.servName, tb.servOpti, tf.name servOptiName, tr.carrName, IFNULL(tun.unread,0) unread, '+
	'tb.depaPort, tg.portName depaPortName, tb.destPort, th.portName destPortName, tb.port, ti.portName PortName, ' +
	'tc.compAlia enqucompAlia, td.compAlia replcompAlia, IFNull(tb.enquTime,\'\') createtime, IFNull(tb.updatetime,\'\') updatetime, '+
	'case when te.servType in (1,3) then CONCAT(te.servName,\'-\',IFNull(tg.portName, \'\'),\'-\', IFNull(th.portName, \'\')) when te.servType=2 then CONCAT(te.servName,\'-\',IFNull(tf.name,\'\'),\'-\',IFNull(ti.portName, \'\') ) else \'\' end content, '+
	'IFNull(tb.groupid,0) groupid, IFNull(tb.groupname,\'\') groupname, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
	'IF(te.servType=1 OR te.servType=3,tyb.ISUser,tyf.ISUser) ISUser, IF(te.servType=1 OR te.servType=3,tyb.ISEV,tyf.ISEV) ISEV, '+
	'case when tb.enquer=? then tb.repler when tb.repler=? then tb.enquer else 0 end otheruser, '+
	'case when tb.enquer=? then td.VIPType when tb.repler=? then tc.VIPType else 0 end otherVIPType, '+
	'case when tb.enquer=? then td.compName when tb.repler=? then tc.compName else 0 end otherusercompName, '+
	'case when tb.enquer=? then td.video when tb.repler=? then tc.video else 0 end otheruservideo, '+
	'case when tb.enquer=? then td.information when tb.repler=? then tc.information else 0 end otheruserinformation, '+
	'case when tb.enquer=? then td.advinfo when tb.repler=? then tc.advinfo else 0 end otheruseradvinfo, '+
	'case when tb.enquer=? then td.mobi when tb.repler=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
	'case when tb.enquer=? then td.balance when tb.repler=? then tc.balance else 0 end otherbalance '+
	'from wm_oneByone tb '+
	'LEFT JOIN v_user tc on tb.enquer = tc.user ' +
	'LEFT JOIN v_user td on tb.repler = td.user ' +
	'LEFT JOIN wm_serv te on te.serv = tb.serv ' +
	'LEFT JOIN wm_servOpti tf on tb.servOpti = tf.servOpti ' +
	'LEFT JOIN wm_port tg on tb.depaPort = tg.port ' +
	'LEFT JOIN wm_port th on tb.destPort = th.port ' +
	'LEFT JOIN wm_port ti on tb.port = ti.port ' +
	'LEFT JOIN wm_carr tr on tb.carr = tr.carr ' +
	'LEFT JOIN v_user ts on ts.user = ? ' +
	'LEFT JOIN v_userByB tyb on tyb.user = ? ' +
	'LEFT JOIN v_userByF tyf on tyf.user = ? ' +
	'LEFT JOIN wm_SysRemark tl ON tl.code = \'CH\' '+
	'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (tb.repler=tfol.followeduser OR tb.enquer=tfol.followeduser) AND tfol.groupEnble=1 '+
	'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'ONE\' group by ID) tun ON tun.ID = tb.oneByone '+
	'LEFT JOIN wm_platUser tp on tb.platUseruserAcco = tp.userAcco '+
	'WHERE (tb.enquer = ? OR tb.repler = ?) AND tb.groupEnble=1 '+
	'AND (datediff(Now(),tb.updateTime)<=5 OR ts.VIPType <= substring(tl.Content,1,1) OR (ts.VIPType >= substring(tl.Content,4,1) AND ts.VIPType >=5)) '+
	'order by tb.updatetime desc;';
	param.push(user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user);
	mysql_query(sql, param, callback);
}

module.exports.getChatENQList = function(user, callback) {
	var param = [];
	var sql = 'SELECT \'ONE\' EType, tb.oneByone ID, tb.lastuser, tb.enquer, tc.name enquerName, tb.repler, td.name replerName,  '+
	'tb.serv, te.servType, te.servName, tb.servOpti, tf.name servOptiName, IFNULL(tun.unread,0) unread, '+
	'tb.depaPort, tg.portName depaPortName, tb.destPort, th.portName destPortName, tb.port, ti.portName PortName, ' +
	'tc.compAlia enqucompAlia, td.compAlia replcompAlia, IFNull(tb.enquTime,\'\') createtime, IFNull(tb.updatetime,\'\') updatetime, '+
	'case when te.servType in (1,3) then CONCAT(te.servName,\'-\',IFNull(tg.portName, \'\'),\'-\', IFNull(th.portName, \'\')) when te.servType=2 then CONCAT(te.servName,\'-\',IFNull(tf.name,\'\'),\'-\',IFNull(ti.portName, \'\') ) else \'\' end content, '+
	'IFNull(tb.groupid,0) groupid, IFNull(tb.groupname,\'\') groupname, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
	'IF(te.servType=1 OR te.servType=3,tyb.ISUser,tyf.ISUser) ISUser, IF(te.servType=1 OR te.servType=3,tyb.ISEV,tyf.ISEV) ISEV, '+
	'case when tb.enquer=? then tb.repler when tb.repler=? then tb.enquer else 0 end otheruser, '+
	'case when tb.enquer=? then td.VIPType when tb.repler=? then tc.VIPType else 0 end otherVIPType, '+
	'case when tb.enquer=? then td.compName when tb.repler=? then tc.compName else 0 end otherusercompName, '+
	'case when tb.enquer=? then td.video when tb.repler=? then tc.video else 0 end otheruservideo, '+
	'case when tb.enquer=? then td.information when tb.repler=? then tc.information else 0 end otheruserinformation, '+
	'case when tb.enquer=? then td.advinfo when tb.repler=? then tc.advinfo else 0 end otheruseradvinfo, '+
	'case when tb.enquer=? then td.mobi when tb.repler=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
	'case when tb.enquer=? then td.balance when tb.repler=? then tc.balance else 0 end otherbalance '+
	'from wm_oneByone tb '+
	'LEFT JOIN v_user tc on tb.enquer = tc.user ' +
	'LEFT JOIN v_user td on tb.repler = td.user ' +
	'LEFT JOIN wm_serv te on te.serv = tb.serv ' +
	'LEFT JOIN wm_servOpti tf on tb.servOpti = tf.servOpti ' +
	'LEFT JOIN wm_port tg on tb.depaPort = tg.port ' +
	'LEFT JOIN wm_port th on tb.destPort = th.port ' +
	'LEFT JOIN wm_port ti on tb.port = ti.port ' +
	'LEFT JOIN v_user ts on ts.user = ? ' +
	'LEFT JOIN v_userByB tyb on tyb.user = ? ' +
	'LEFT JOIN v_userByF tyf on tyf.user = ? ' +
	'LEFT JOIN wm_SysRemark tl ON tl.code = \'CH\' '+
	'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (tb.repler=tfol.followeduser OR tb.enquer=tfol.followeduser) AND tfol.groupEnble=1 '+
	'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'ONE\' group by ID) tun ON tun.ID = tb.oneByone '+
	'LEFT JOIN wm_platUser tp on tb.platUseruserAcco = tp.userAcco '+
	'WHERE (tb.enquer = ? OR tb.repler = ?) AND tb.groupEnble=1 '+
	'AND (datediff(Now(),tb.updateTime)<=5 OR ts.VIPType <= substring(tl.Content,1,1) OR (ts.VIPType >= substring(tl.Content,4,1) AND ts.VIPType >=5)) '+
	'UNION '+ 
	'SELECT \'SEN\' EType, ta.selfrepl ID, ta.lastuser, tb.enquer, tc.name enquerName, ta.user, td.name replerName,  '+ 
	'tb.serv, te.servType, te.servName, 0 servOpti, \'\' servOptiName, IFNULL(tun.unread,0) unread, '+
	'tb.depaPort, tg.portName depaPortName, tb.destPort, th.portName destPortName, 0 port, \'\' PortName, ' +
	'tc.compAlia enqucompAlia, td.compAlia replcompAlia, IFNull(tb.enquTime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, '+
	'CONCAT(te.servName,\'-\',IFNull(tg.portName, \'\'),\'-\', IFNull(th.portName, \'\')) content, '+
	'IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
	'1 ISUser, 1 ISEV, '+
	'case when tb.enquer=? then ta.user when ta.user=? then tb.enquer else 0 end otheruser, '+
	'case when tb.enquer=? then td.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
	'case when tb.enquer=? then td.compName when ta.user=? then tc.compName else 0 end otherusercompName, '+
	'case when tb.enquer=? then td.video when ta.user=? then tc.video else 0 end otheruservideo, '+
	'case when tb.enquer=? then td.information when ta.user=? then tc.information else 0 end otheruserinformation, '+
	'case when tb.enquer=? then td.advinfo when ta.user=? then tc.advinfo else 0 end otheruseradvinfo, '+
	'case when tb.enquer=? then td.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
	'case when tb.enquer=? then td.balance when ta.user=? then tc.balance else 0 end otherbalance '+
	'from wm_selfrepl ta '+
	'LEFT JOIN wm_selfenqu tb on ta.selfenqu = tb.selfenqu ' +
	'LEFT JOIN v_user tc on tb.enquer = tc.user ' +
	'LEFT JOIN v_user td on ta.user = td.user ' +
	'LEFT JOIN wm_serv te on te.serv = tb.serv ' +
	'LEFT JOIN wm_port tg on tb.depaPort = tg.port ' +
	'LEFT JOIN wm_port th on tb.destPort = th.port ' +
	'LEFT JOIN wm_SysRemark tl ON tl.code = \'CH\' '+
	'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR tb.enquer=tfol.followeduser) AND tfol.groupEnble=1 '+
	'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'SEN\' group by ID) tun ON tun.ID = ta.selfenqu '+
	'LEFT JOIN wm_platUser tp ON tc.BBplatUser = tp.platUser '+
	'WHERE (tb.enquer = ? OR ta.user = ?) AND ta.groupEnble=1 '+
	'AND (datediff(Now(),ta.updateTime)<=5) '+
	'order by updatetime desc;';
	param.push(user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
	user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user);
	mysql_query(sql, param, callback);
}


module.exports.getChatSQList = function(user, callback) {
	var param = [];
	var sql = 'SELECT ta.advantagechat ID, ta.advantage otherID, ta.lastuser, \'YJ\' EType, IFNull(ta.createtime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, '+
				'ta.serv, 0 servOpti, ta.depaPort, ta.destPort, 0 port,  IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, tyb.ISUser, tyb.ISEV, '+ 
				'IFNULL(tun.unread,0) unread, CONCAT(te.servName, \'-\', tf.portName, \'-\', th.portName ) content, '+
				'tb.`user` repler, ta.`user` enquer, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow,'+
				'case when tb.user=? then ta.user when ta.user=? then tb.user else 0 end otheruser, '+
				'case when tb.user=? then td.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
				'case when tb.user=? then td.compName when ta.user=? then tc.compName else \'\' end otherusercompName, '+
				'case when tb.user=? then td.video when ta.user=? then tc.video else \'\' end otheruservideo, '+
				'case when tb.user=? then td.information when ta.user=? then tc.information else \'\' end otheruserinformation, '+
				'case when tb.user=? then td.advinfo when ta.user=? then tc.advinfo else \'\' end otheruseradvinfo, '+
				'case when tb.user=? then td.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
				'case when tb.user=? then td.balance when ta.user=? then tc.balance else 0 end otherbalance '+
				'FROM wm_advantagechat ta '+
				'LEFT JOIN wm_advantage tb on ta.advantage = tb.advantage '+
				'LEFT JOIN v_user tc on tb.user = tc.user ' +
				'LEFT JOIN v_user td on ta.user = td.user ' +
				'LEFT JOIN wm_serv te on te.serv = tb.serv ' +
				'LEFT JOIN wm_port tf on ta.depaPort = tf.port ' +
				'LEFT JOIN wm_port th on ta.destPort = th.port ' +
				'LEFT JOIN v_user ts on ts.user = ? ' +
				'LEFT JOIN v_userByB tyb on tyb.user = ? ' +
				'LEFT JOIN wm_SysRemark tl ON tl.code = \'CH\' '+
				'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR tb.user=tfol.followeduser) AND tfol.groupEnble=1 '+
				'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'YJ\' group by ID) tun ON tun.ID = ta.advantagechat '+
				'LEFT JOIN wm_platUser tp ON tc.BBplatUser = tp.platUser '+
				'WHERE (ta.user = ? OR tb.user = ?) and (datediff(Now(),ta.updateTime)<=5 OR  ts.VIPType <= substring(tl.Content,3,1) OR (ts.VIPType >= substring(tl.Content,6,1) AND ts.VIPType >=5) ) AND ta.groupEnble=1 '+
				'UNION '+
				'SELECT ta.contchat ID, ta.cont otherID, ta.lastuser, \'FW\' EType, IFNull(ta.createtime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, '+ 
				'tb.serv, tb.servOpti, 0 depaPort, 0 destPort, tb.port, IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, tyf.ISUser, tyf.ISEV, '+ 
				'IFNULL(tun.unread,0) unread, CONCAT(te.servName, \'-\', tf.name, \'-\', tg.portName) content, '+
				'tb.`user` repler, ta.`user` enquer, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
				'case when tb.user=? then ta.user when ta.user=? then tb.user else 0 end otheruser, '+
				'case when tb.user=? then td.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
				'case when tb.user=? then td.compName when ta.user=? then tc.compName else \'\' end otherusercompName, '+
				'case when tb.user=? then td.video when ta.user=? then tc.video else \'\' end otheruservideo, '+
				'case when tb.user=? then td.information when ta.user=? then tc.information else \'\' end otheruserinformation, '+
				'case when tb.user=? then td.advinfo when ta.user=? then tc.advinfo else \'\' end otheruseradvinfo, '+
				'case when tb.user=? then td.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
				'case when tb.user=? then td.balance when ta.user=? then tc.balance else 0 end otherbalance '+
				'FROM wm_contchat ta '+
				'LEFT JOIN wm_cont tb on ta.cont = tb.cont '+
				'LEFT JOIN v_user tc on tb.user = tc.user ' +
				'LEFT JOIN v_user td on ta.user = td.user ' +
				'LEFT JOIN wm_serv te on te.serv = tb.serv ' +
				'LEFT JOIN wm_servOpti tf on tb.servOpti = tf.servOpti ' +
				'LEFT JOIN wm_port tg on tb.port = tg.port ' +	
				'LEFT JOIN v_user ts on ts.user = ? ' +
				'LEFT JOIN v_userByF tyf on tyf.user = ? ' +
				'LEFT JOIN wm_SysRemark tl ON tl.code = \'CH\' '+
				'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR tb.user=tfol.followeduser) AND tfol.groupEnble=1 '+
				'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'FW\' group by ID) tun ON tun.ID = ta.contchat '+
				'LEFT JOIN wm_platUser tp ON tc.BBplatUser = tp.platUser '+
				'WHERE (ta.user = ? OR tb.user = ?) and (datediff(Now(),ta.updateTime)<=5 OR ts.VIPType <= substring(tl.Content,3,1) OR (ts.VIPType >= substring(tl.Content,6,1) AND ts.VIPType >=5) ) AND ta.groupEnble=1 ' +
				// 'UNION '+
				// 'SELECT ta.userchat ID, ta.user otherID, ta.lastuser, \'VIP\' EType, IFNull(ta.createtime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, '+ 
				// '0 serv, 0 servOpti, 0 depaPort, 0 destPort, 0 port,  IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, tyv.ISUser, tyv.ISEV, '+ 
				// 'IFNULL(tun.unread,0) unread, CONCAT(tf.name, \'-\', tg.portName) content, '+
				// 'ta.`user` repler, ta.linkuser enquer, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
				// 'case when ta.linkuser=? then ta.user when ta.user=? then ta.linkuser else 0 end otheruser, '+
				// 'case when ta.linkuser=? then tb.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
				// 'case when ta.linkuser=? then tb.compName when ta.user=? then tc.compName else \'\' end otherusercompName, '+
				// 'case when ta.linkuser=? then tb.video when ta.user=? then tc.video else \'\' end otheruservideo, '+
				// 'case when ta.linkuser=? then tb.information when ta.user=? then tc.information else \'\' end otheruserinformation, '+
				// 'case when ta.linkuser=? then tb.advinfo when ta.user=? then tc.advinfo else \'\' end otheruseradvinfo, '+
				// 'case when ta.linkuser=? then tb.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
				// 'case when ta.linkuser=? then tb.balance when ta.user=? then tc.balance else 0 end otherbalance '+
				// 'FROM wm_userchat ta '+
				// 'LEFT JOIN v_user tb on ta.user = tb.user '+
				// 'LEFT JOIN v_user tc on ta.linkuser = tc.user ' +
				// 'LEFT JOIN wm_indu tf ON tb.indu = tf.indu '+
				// 'LEFT JOIN wm_port tg on tb.port = tg.port ' +	
				// 'LEFT JOIN v_user ts on ts.user = ? ' +
				// 'LEFT JOIN v_userByV tyv on tyv.user = ? ' +
				// 'LEFT JOIN wm_SysRemark tl ON tl.code = \'CH\' '+
				// 'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR ta.linkuser=tfol.followeduser) AND tfol.groupEnble=1 '+
				// 'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'VIP\' group by ID) tun ON tun.ID = ta.userchat '+
				// 'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsBBVip=1 Limit 1) tp ON 1=1 '+
				// 'WHERE (ta.user = ? OR ta.linkuser = ?) and (datediff(Now(),ta.updateTime)<=5 OR ts.VIPType <= substring(tl.Content,3,1) OR (ts.VIPType >= substring(tl.Content,6,1) AND ts.VIPType >=5) ) AND ta.groupEnble=1 ' +
				'UNION '+
				'SELECT ta.cususerchat ID, ta.user otherID, ta.lastuser, \'CUS\' EType, IFNull(ta.createtime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, '+ 
				'ta.serv, 0 servOpti, ta.depaPort, ta.destPort, 0 port,  IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, tyb.ISUser, tyb.ISEV, '+
				'IFNULL(tun.unread,0) unread, CONCAT(tse.servName, \'-\',ifNull(td.portName, td1.lineName) , \'-\', ifNull(te.portName, te1.lineName) ) content, '+
				'ta.`user` repler, ta.linkuser enquer, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
				'case when ta.linkuser=? then ta.user when ta.user=? then ta.linkuser else 0 end otheruser, '+
				'case when ta.linkuser=? then tb.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
				'case when ta.linkuser=? then tb.compName when ta.user=? then tc.compName else \'\' end otherusercompName, '+
				'case when ta.linkuser=? then tb.video when ta.user=? then tc.video else \'\' end otheruservideo, '+
				'case when ta.linkuser=? then tb.information when ta.user=? then tc.information else \'\' end otheruserinformation, '+
				'case when ta.linkuser=? then tb.advinfo when ta.user=? then tc.advinfo else \'\' end otheruseradvinfo, '+
				'case when ta.linkuser=? then tb.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
				'case when ta.linkuser=? then tb.balance when ta.user=? then tc.balance else 0 end otherbalance '+
				'FROM wm_cususerchat ta '+
				'LEFT JOIN v_user tb on ta.user = tb.user '+
				'LEFT JOIN v_user tc on ta.linkuser = tc.user ' +
				'LEFT JOIN wm_serv tse on tse.serv = ta.serv ' +
				'LEFT JOIN wm_line AS td1 ON ta.depaLine = td1.line ' +
				'LEFT JOIN wm_port AS td ON ta.depaPort = td.`port` ' +
				'LEFT JOIN wm_line AS te1 ON ta.destLine = te1.line ' +
				'LEFT JOIN wm_port AS te ON ta.destPort = te.`port` ' +
				'LEFT JOIN v_user ts on ts.user = ? ' +
				'LEFT JOIN v_userByB tyb on tyb.user = ? ' +
				'LEFT JOIN wm_SysRemark tl ON tl.code = \'CH\' '+
				'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR ta.linkuser=tfol.followeduser) AND tfol.groupEnble=1 '+
				'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'CUS\' group by ID) tun ON tun.ID = ta.cususerchat '+
				'LEFT JOIN wm_platUser tp ON tc.BBplatUser = tp.platUser '+
				'WHERE (ta.user = ? OR ta.linkuser = ?) and (datediff(Now(),ta.updateTime)<=5 OR ts.VIPType <= substring(tl.Content,3,1) OR (ts.VIPType >= substring(tl.Content,6,1) AND ts.VIPType >=5) ) AND ta.groupEnble=1 ' +
				'ORDER BY updatetime DESC;';
	param.push(user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
				user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
				user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
				user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user);
	mysql_query(sql, param, callback);
}

module.exports.getChatAuList = function(user, callback) {
	var param = [];
	var sql = 	'SELECT ta.userchat ID, ta.user otherID, ta.lastuser, \'VIP\' EType, IFNull(ta.createtime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime, '+ 
				'0 serv, 0 servOpti, 0 depaPort, 0 destPort, 0 port,  IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, tyv.ISUser, tyv.ISEV, '+ 
				'IFNULL(tun.unread,0) unread, CONCAT(tf.name, \'-\', tg.portName) content, '+
				'ta.`user` repler, ta.linkuser enquer, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
				'case when ta.linkuser=? then ta.user when ta.user=? then ta.linkuser else 0 end otheruser, '+
				'case when ta.linkuser=? then tb.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
				'case when ta.linkuser=? then tb.compName when ta.user=? then tc.compName else \'\' end otherusercompName, '+
				'case when ta.linkuser=? then tb.video when ta.user=? then tc.video else \'\' end otheruservideo, '+
				'case when ta.linkuser=? then tb.information when ta.user=? then tc.information else \'\' end otheruserinformation, '+
				'case when ta.linkuser=? then tb.advinfo when ta.user=? then tc.advinfo else \'\' end otheruseradvinfo, '+
				'case when ta.linkuser=? then tb.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
				'case when ta.linkuser=? then tb.balance when ta.user=? then tc.balance else 0 end otherbalance '+
				'FROM wm_userchat ta '+
				'LEFT JOIN v_user tb on ta.user = tb.user '+
				'LEFT JOIN v_user tc on ta.linkuser = tc.user ' +
				'LEFT JOIN wm_indu tf ON tb.indu = tf.indu '+
				'LEFT JOIN wm_port tg on tb.port = tg.port ' +	
				'LEFT JOIN v_user ts on ts.user = ? ' +
				'LEFT JOIN v_userByV tyv on tyv.user = ? ' +
				'LEFT JOIN wm_SysRemark tl ON tl.code = \'CH\' '+
				'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR ta.linkuser=tfol.followeduser) AND tfol.groupEnble=1 '+
				'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'VIP\' group by ID) tun ON tun.ID = ta.userchat '+
				'LEFT JOIN (select platUser, userAcco, mobi, email FROM wm_platUser WHERE IsBBVip=1 Limit 1) tp ON 1=1 '+
				'WHERE (ta.user = ? OR ta.linkuser = ?) and (datediff(Now(),ta.updateTime)<=5 OR ts.VIPType <= substring(tl.Content,3,1) OR (ts.VIPType >= substring(tl.Content,6,1) AND ts.VIPType >=5) ) AND ta.groupEnble=1 ' +
				'ORDER BY updatetime DESC;';
	param.push(user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user);
	mysql_query(sql, param, callback);
}

//推广列表 
module.exports.getChatSPList = function(user, callback) {
	var param = [];
	var sql = 'SELECT ta.spotgoodschat ID, ta.spotgoods otherID, ta.lastuser, \'SP\' EType, IFNull(ta.createtime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime,'+
				'0 serv, 0 servOpti, 0 depaPort, 0 destPort, 0 port, IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, tyb.ISUser, tyb.ISEV, '+ 
				'IFNULL(tun.unread,0) unread, tb.resUser repler, ta.`user` enquer, tb.theme content, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
				'case when tb.resUser=? then ta.user when ta.user=? then tb.resUser else 0 end otheruser, '+
				'case when tb.resUser=? then td.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
				'case when tb.resUser=? then td.compName when ta.user=? then tc.compName else \'\' end otherusercompName, '+
				'case when tb.resUser=? then td.video when ta.user=? then tc.video else \'\' end otheruservideo, '+
				'case when tb.resUser=? then td.information when ta.user=? then tc.information else \'\' end otheruserinformation, '+
				'case when tb.resUser=? then td.advinfo when ta.user=? then tc.advinfo else \'\' end otheruseradvinfo, '+
				'case when tb.resUser=? then td.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
				'case when tb.resUser=? then td.balance when ta.user=? then tc.balance else 0 end otherbalance '+
				'FROM wm_spotgoodschat ta '+
				'LEFT JOIN wm_spotgoods tb on ta.spotgoods = tb.spotgoods '+
				'LEFT JOIN v_user tc on tb.resUser = tc.user ' +
				'LEFT JOIN v_user td on ta.user = td.user ' +
				'LEFT JOIN v_user ts on ts.user = ? ' +
				'LEFT JOIN v_userByB tyb on tyb.user = ? ' +
				'LEFT JOIN wm_SysRemark tl ON tl.code = \'CH\' '+
				'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR tb.resUser=tfol.followeduser) AND tfol.groupEnble=1 '+
				'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'SP\' group by ID) tun ON tun.ID = ta.spotgoodschat '+
				'LEFT JOIN wm_platUser tp ON tb.platUseruserAcco = tp.userAcco '+
				'WHERE (ta.`user` = ? OR tb.resUser = ?) AND ta.groupEnble=1 '+
				'and (datediff(Now(),ta.updateTime)<=5 OR ts.VIPType <= substring(tl.Content,2,1) OR (ts.VIPType >= substring(tl.Content,5,1) AND ts.VIPType >=5) ) '+
				'UNION '+
				'SELECT ta.marketchat ID, ta.market otherID, ta.lastuser, \'JS\' EType, IFNull(ta.createtime,\'\') createtime, IFNull(ta.updatetime,\'\') updatetime,'+
				'0 serv, 0 servOpti, 0 depaPort, 0 destPort, 0 port, IFNull(ta.groupid,0) groupid, IFNull(ta.groupname,\'\') groupname, tyb.ISUser, tyb.ISEV, '+ 
				'IFNULL(tun.unread,0) unread, tb.resUser repler, ta.`user` enquer, tb.theme content, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail, IFNULL(tfol.follow,0) follow, '+
				'case when tb.resUser=? then ta.user when ta.user=? then tb.resUser else 0 end otheruser, '+
				'case when tb.resUser=? then td.VIPType when ta.user=? then tc.VIPType else 0 end otherVIPType, '+
				'case when tb.resUser=? then td.compName when ta.user=? then tc.compName else \'\' end otherusercompName, '+
				'case when tb.resUser=? then td.video when ta.user=? then tc.video else \'\' end otheruservideo, '+
				'case when tb.resUser=? then td.information when ta.user=? then tc.information else \'\' end otheruserinformation, '+
				'case when tb.resUser=? then td.advinfo when ta.user=? then tc.advinfo else \'\' end otheruseradvinfo, '+
				'case when tb.resUser=? then td.mobi when ta.user=? then IFNULL(tc.mobi,\'\') else \'\' end othermobi, '+
				'case when tb.resUser=? then td.balance when ta.user=? then tc.balance else 0 end otherbalance '+
				'FROM wm_marketchat ta '+
				'LEFT JOIN wm_market tb on ta.market = tb.market '+
				'LEFT JOIN v_user tc on tb.resUser = tc.user ' +
				'LEFT JOIN v_user td on ta.user = td.user ' +
				'LEFT JOIN v_user ts on ts.user = ? ' +
				'LEFT JOIN v_userByB tyb on tyb.user = ? ' +
				'LEFT JOIN wm_SysRemark tl ON tl.code = \'JS\' '+
				'LEFT JOIN wm_follow tfol ON tfol.followuser=? AND (ta.user=tfol.followeduser OR tb.resUser=tfol.followeduser) AND tfol.groupEnble=1 '+
				'LEFT JOIN (select count(1) unread, ID from wm_chatscan where hadread=0 AND user=? AND EType=\'JS\' group by ID) tun ON tun.ID = ta.marketchat '+
				'LEFT JOIN wm_platUser tp ON tc.BBplatUser = tp.platUser '+
				'WHERE (ta.`user` = ? OR tb.resUser = ?) AND ta.groupEnble=1 '+
				'and (datediff(Now(),ta.updateTime)<=5 OR ts.VIPType <= substring(tl.Content,2,1) OR (ts.VIPType >= substring(tl.Content,5,1) AND ts.VIPType >=5) ) '+
				
				'ORDER BY updateTime DESC;';
	param.push(user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,
				user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user,user);
	mysql_query(sql, param, callback);
}

module.exports.getChatExmList = function(user, callback) {
	var param = [];
	var sql = 'SELECT ta.EType,ta.ID,ta.createtime,tb.senduser enquer, tc.name enquerName, tm.user repler, td.name replerName from '+
	'(SELECT EType, ID, Max(createtime) createtime FROM wm_chat where senduser=? AND EType=\'EXM\' GROUP BY EType,ID) ta '+
	'LEFT JOIN wm_exhibition tb on ta.ID = tb.exhibition '+
	'LEFT JOIN wm_exhibitionitem tm on tm.exhibition = tb.exhibition '+
	'LEFT JOIN v_user tc on tb.senduser = tc.user ' +
	'LEFT JOIN v_user td on tm.user = td.user ' + 
	'LEFT JOIN wm_platUser tp ON tc.BBplatUser = tp.platUser '+
	'WHERE 1=1 ORDER BY ta.exhibition DESC; ';
	param.push(user);
	mysql_query(sql, param, callback);
}

//询价对话详情
module.exports.getenquChat = function(chat, callback) {
	mysql_query('SELECT ta.chat,  ta.EType, tu.enquStat, ta.ID,tl.simprepl,tl.simpenqu, ta.Message,ta.createtime, tc.UserInfoScanF, tr.compAlia sendcompAlia, tr.name sendname,'+
	'tu.enquer, tb.compName enquercompName, tb.wxtoken enquerwxtoken, tl.repler, tc.compName replcompName, tc.wxtoken replerwxtoken, tu.ccto, td.wxtoken cctowxtoken, tu.mngr, te.wxtoken mngrwxtoken, ' +
	'tpa.portName depaportName, tst.portName destportName, '+
	'tm.portName enquerportName, tn.name enquerinduName, ts.servName, tp.email Operuseremail ' +
	'FROM wm_chat ta '+
	'left join wm_simprepl tl on ta.ID = tl.simprepl AND ta.EType = \'RE\' ' +
	'left join wm_simpenqu tu on tl.simpenqu = tu.simpenqu ' +
	'left join v_user tr on ta.senduser = tr.user '+
	'left join v_user tb on tu.enquer = tb.user '+
	'left join v_user tc on tl.repler = tc.user '+
	'left join v_user td on tu.ccto = td.user '+
	'left join v_user te on tu.mngr = te.user '+
	'left join wm_serv ts on ts.serv = tu.serv ' +
	'left join wm_port tpa on tu.depaport = tpa.port ' +
	'left join wm_port tst on tu.destport = tst.port ' +
	'left join wm_port tm on tb.port = tm.port ' +
	'left join wm_indu tn on tb.indu = tn.indu ' +
	'left join wm_platUser tp on tu.OperuserAcco = tp.userAcco '+
	'WHERE ta.chat= ? LIMIT 1;', [chat], callback);
};

//一对一对话详情
module.exports.getoneChat = function(chat, callback) {
	mysql_query('SELECT ta.chat, ta.EType, ta.ID,tl.oneByone, ta.Message,ta.createtime, tc.UserInfoScanF,tr.compAlia sendcompAlia, tr.name sendname, '+
	'tl.enquer, tb.compName enquercompName, tb.wxtoken enquerwxtoken, tl.repler, tc.compName replcompName, tc.wxtoken replerwxtoken, '+
	'tpa.portName depaportName, tst.portName destportName, tm.portName enquerportName, '+
	'tn.name enquerinduName, ts.servName, tp.name Operusername, tp.email Operuseremail ' +
	'FROM wm_chat ta '+
	'left join wm_oneByone tl on ta.ID = tl.oneByone AND ta.EType = \'ONE\' ' +
	'left join v_user tr on ta.senduser = tr.user '+
	'left join v_user tb on tl.enquer = tb.user '+
	'left join v_user tc on tl.repler = tc.user '+
	'left join wm_serv ts on ts.serv = tl.serv ' +
	'left join wm_port tpa on tl.depaport = tpa.port ' +
	'left join wm_port tst on tl.destport = tst.port ' +
	'left join wm_port tm on tl.port = tm.port ' +
	'left join wm_indu tn on tb.indu = tn.indu ' +
	'left join wm_platUser tp on tl.platUseruserAcco = tp.userAcco '+
	'WHERE ta.chat= ? LIMIT 1;', [chat], callback);
};

//天天沙龙对话详情
module.exports.getExmChat = function(chat, callback) {
	mysql_query('SELECT ta.chat, ta.EType, ta.ID, tl.exhibitionitem, ts.exhibition, ts.Title, ta.Message, ta.createtime, tr.compAlia sendcompAlia, tr.name sendname,  '+
	'ts.senduser enquer, tb.compName enquercompName, tb.wxtoken enquerwxtoken, tl.user repler, tc.compName replcompName, tc.wxtoken replerwxtoken ' +
	'FROM wm_chat ta '+
	'left join wm_exhibitionitem tl on ta.ID = tl.exhibitionitem AND ta.EType = \'EXM\' ' +
	'left join wm_exhibition ts on ts.exhibition = tl.exhibition '+
	'left join v_user tr on ta.senduser = tr.user '+
	'left join v_user tb on ts.senduser = tb.user '+
	'left join v_user tc on tl.user = tc.user '+
	'WHERE ta.chat= ? LIMIT 1;', [chat], callback);
};

//法律咨询对话详情
module.exports.getLEChat = function(chat, callback) {
	mysql_query('SELECT ta.chat, ta.EType, ta.ID, tl.legalexpertsitem, tl.legalexperts, ts.range, ta.Message, ta.createtime, tr.compAlia sendcompAlia, tr.name sendname,  '+
	'ts.user enquer, tb.compName enquercompName, tb.wxtoken enquerwxtoken, tl.askuser repler, tc.compName replcompName, tc.wxtoken replerwxtoken ' +
	'FROM wm_chat ta '+
	'left join wm_legalexpertsitem tl on ta.ID = tl.legalexpertsitem AND ta.EType = \'LE\' ' +
	'left join wm_legalexperts ts on ts.legalexperts = tl.legalexperts '+
	'left join v_user tr on ta.senduser = tr.user '+
	'left join v_user tb on ts.user = tb.user '+
	'left join v_user tc on tl.askuser = tc.user '+
	'WHERE ta.chat= ? LIMIT 1;', [chat], callback);
};

//对话详情
module.exports.getSpotChat = function(chat, callback) {
	mysql_query('SELECT ta.chat, ta.EType, ta.ID, tl.spotgoodschat, tl.spotgoods, ta.Message,ta.createtime, tr.compAlia sendcompAlia, tr.name sendname,  '+
	'ts.resUser enquer, tb.compName enquercompName, tb.wxtoken enquerwxtoken, ts.theme, tl.user repler, tc.compName replcompName, tc.wxtoken replerwxtoken, tp.email Operuseremail  '+
	'FROM wm_chat ta '+
	'left join wm_spotgoodschat tl on ta.ID = tl.spotgoodschat AND ta.EType = \'SP\' ' +
	'left join wm_spotgoods ts on ts.spotgoods = tl.spotgoods '+
	'left join v_user tr on ta.senduser = tr.user  '+ 
	'left join v_user tb on ts.resUser = tb.user '+
	'left join v_user tc on tl.user = tc.user '+
	'left join wm_platUser tp on ts.platUseruserAcco = tp.userAcco '+
	'WHERE ta.chat= ? LIMIT 1;', [chat], callback);
};

//对话详情
module.exports.getAdChat = function(chat, callback) {
	mysql_query('SELECT ta.chat, ta.EType, ta.ID, tl.advantagechat, tl.advantage, ta.Message,ta.createtime, tr.compAlia sendcompAlia, tr.name sendname,  '+
	'ts.user enquer, tb.compName enquercompName, tb.wxtoken enquerwxtoken, tl.user repler, tc.compName replcompName, tc.wxtoken replerwxtoken, '+
	'tl.serv, td.servName, tl.depaPort, te.portName depaName, tl.destPort, tg.portName destName, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail '+
	'FROM wm_chat ta '+
	'left join wm_advantagechat tl on ta.ID = tl.advantagechat AND ta.EType = \'YJ\' ' +
	'left join wm_advantage ts on ts.advantage = tl.advantage '+
	'left join v_user tr on ta.senduser = tr.user  '+
	'left join v_user tb on ts.user = tb.user '+
	'left join v_user tc on tl.user = tc.user '+
	'left join wm_serv td ON td.serv = tl.serv '+
	'left join wm_port te ON tl.depaPort = te.`port` '+
	'left join wm_port tg ON tl.destPort = tg.`port` '+	
	'LEFT JOIN wm_platUser tp ON ts.platUseruserAcco = tp.userAcco '+
	'WHERE ta.chat= ? LIMIT 1;', [chat], callback);
};

//对话详情
module.exports.getConChat = function(chat, callback) {
	mysql_query('SELECT ta.chat, ta.EType, ta.ID, tl.contchat, tl.cont, ta.Message,ta.createtime, tr.compAlia sendcompAlia, tr.name sendname,  '+
	'ts.user enquer, tb.compName enquercompName, tb.wxtoken enquerwxtoken, tl.user repler, tc.compName replcompName, tc.wxtoken replerwxtoken, '+
	'td.servName, te.name servOptiName, tg.portName, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail '+
	'FROM wm_chat ta '+
	'left join wm_contchat tl on ta.ID = tl.contchat AND ta.EType = \'FW\' ' +
	'left join wm_cont ts on ts.cont = tl.cont '+
	'left join v_user tr on ta.senduser = tr.user  '+
	'left join v_user tb on ts.user = tb.user '+
	'left join v_user tc on tl.user = tc.user '+
	'left join wm_serv td ON ts.serv = td.serv ' +	
	'left join wm_servOpti te ON ts.servOpti = te.servOpti ' +
	'left join wm_port tg ON ts.`port` = tg.`port` '+	
	'LEFT JOIN wm_platUser tp ON ts.platUseruserAcco = tp.userAcco '+
	'WHERE ta.chat= ? LIMIT 1;', [chat], callback);
};

//对话详情
module.exports.getVipChat = function(chat, callback) {
	mysql_query('SELECT ta.chat, ta.EType, ta.ID, tl.userchat, tl.user, ta.Message,ta.createtime, tr.compAlia sendcompAlia, tr.name sendname,  '+
	'tl.user enquer, ts.compName enquercompName, ts.wxtoken enquerwxtoken, tl.linkuser repler, tc.compName replcompName, tc.wxtoken replerwxtoken, '+
	'tf.name induName, tg.portName, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail '+
	'FROM wm_chat ta '+
	'left join wm_userchat tl on ta.ID = tl.userchat AND ta.EType = \'VIP\' ' +
	'left join v_user tr on ta.senduser = tr.user  '+
	'left join v_user ts on ts.user = tl.user '+
	'left join v_user tc on tc.user = tl.linkuser '+
	'left join wm_indu tf ON ts.indu = tf.indu '+
	'left join wm_port tg ON ts.`port` = tg.`port` '+
	'LEFT JOIN wm_platUser tp ON ts.BBplatUser = tp.platUser '+
	'WHERE ta.chat= ? LIMIT 1;', [chat], callback);
};

//对话详情
module.exports.getCusChat = function(chat, callback) {
	mysql_query('SELECT ta.chat, ta.EType, ta.ID, tl.cususerchat, tl.user, ta.Message,ta.createtime, tr.compAlia sendcompAlia, tr.name sendname,  '+
	'tl.user enquer, ts.compName enquercompName, ts.wxtoken enquerwxtoken, tl.linkuser repler, tc.compName replcompName, tc.wxtoken replerwxtoken, '+
	'td.servName, te.portName depaName, tg.portName destName, IFNULL(tp.mobi,\'\') platmobi, IFNULL(tp.email,\'\') platemail '+
	'FROM wm_chat ta '+
	'left join wm_cususerchat tl on ta.ID = tl.cususerchat AND ta.EType = \'CUS\' ' +
	'left join v_user tr on ta.senduser = tr.user '+
	'left join v_user ts on ts.user = tl.user '+
	'left join v_user tc on tc.user = tl.linkuser '+
	'left join wm_serv td ON td.serv = tl.serv '+
	'left join wm_port te ON tl.depaPort = te.`port` '+
	'left join wm_port tg ON tl.destPort = tg.`port` '+	
	'LEFT JOIN wm_platUser tp ON ts.BBplatUser = tp.platUser '+
	'WHERE ta.chat= ? LIMIT 1;', [chat], callback);
};

//招聘对话详情
module.exports.getRCChat = function(chat, callback) {
	mysql_query('SELECT ta.chat, ta.EType, ts.recruitment, ta.ID, tl.recruitmentchat, tl.recruitment, th.hiringName, ta.Message, ta.createtime, tr.compAlia sendcompAlia, tr.name sendname,  '+
	'ts.user enquer, tb.compName enquercompName, tb.wxtoken enquerwxtoken, tl.user repler, tc.compName replcompName, tc.wxtoken replerwxtoken ' +
	'FROM wm_chat ta '+
	'left join wm_recruitmentchat tl on ta.ID = tl.recruitmentchat AND ta.EType = \'RC\' ' +
	'left join wm_recruitment ts on ts.recruitment = tl.recruitment '+
	'left join v_user tr on ta.senduser = tr.user '+
	'left join v_user tb on ts.user = tb.user '+
	'left join v_user tc on tl.user = tc.user '+
	'left join wm_hiring th on th.hiring = ts.hiring '+
	'WHERE ta.chat= ? LIMIT 1;', [chat], callback);
};

//新建
module.exports.newChat = function(senduser,EType,ID,Message, callback) {
	mysql_query('INSERT INTO wm_chat (senduser,EType,ID,Message,createtime ) VALUES (?,?,?,?,Now());', [senduser,EType,ID,Message], callback);
};

//新建
module.exports.newChatscan = function(user,EType,ID,callback) {
	mysql_query('INSERT INTO wm_chatscan (user,EType,ID,scancount,hadread, updatetime ) VALUES (?,?,?,1,0,Now());', [user,EType,ID], callback);
};

//更新
module.exports.newChatscanAdd = function(user,EType,ID, callback) {
	mysql_query('UPDATE wm_chatscan SET scancount=IFNULL(scancount,0)+1, updatetime=Now() WHERE user=? AND EType=? AND ID=? AND hadread=0;', [user,EType,ID], callback);
};

//阅读
module.exports.ChatscanRead = function(user,EType,ID, callback) {
	mysql_query('UPDATE wm_chatscan SET hadread=1, updatetime=Now() WHERE user=? AND EType=? AND ID=? AND hadread=0;', [user,EType,ID], callback);
};

//验证
module.exports.existsChatscan = function(user,EType,ID, callback) {
	mysql_query('SELECT 1 FROM wm_chatscan WHERE user=? AND EType=? AND ID=? AND hadread=0;', [user,EType,ID], callback);
};

//新建
module.exports.newSMList = function(user,EType,ID,callback) {
	mysql_query('INSERT INTO wm_SMList (user,EType,ID, updatetime) VALUES (?,?,?,Now());', [user,EType,ID], callback);
};

//验证
module.exports.existsSMList = function(user,EType,ID, callback) {
	mysql_query('SELECT 1 FROM wm_SMList WHERE user=? AND EType=? AND ID=?;', [user,EType,ID], callback);
};

//列表模糊
module.exports.getchatinteracts = function(user, Type, callback) {
	var param = [];
	var TypeFoot = Type+'FOOT';
	var TypeFirst = Type+'FIRST';
	var sql = 'SELECT ta.user, tb.Message FootMessage, tc.Message FirstMessage FROM wm_user ta '+
	'LEFT JOIN wm_interact tb ON tb.Type = ? '+
	'LEFT JOIN wm_interact tc ON tc.Type = ? '+
	'WHERE ta.user =? limit 1;';
	param.push(TypeFoot,TypeFirst,user);
	mysql_query(sql, param, callback);
};

//验证存在性
module.exports.existsadvantagechat = function(advantage, user, callback) {
	mysql_query('SELECT 1 FROM wm_advantagechat WHERE advantage=? AND user=? AND IsEv = -1;', [advantage,user], callback);
};

//新建
module.exports.newadvantagechat = function(advantage,user,serv,depaPort,destPort,callback) {
	mysql_query('INSERT INTO wm_advantagechat (advantage,user,serv,depaPort,destPort,createtime,updatetime,IsEv) VALUES (?,?,?,?,?,Now(),Now(),-1);', [advantage,user,serv,depaPort,destPort], callback);
};

//验证
module.exports.existsgroupuser = function(groupid,user, callback) {
	mysql_query('SELECT ? user,count(1) ucount FROM wm_groupuser WHERE groupid=? AND user=?;', [user,groupid,user], callback);
};

//组别添加user
module.exports.newgroupuser = function(groupid,user,admi,callback) {
	mysql_query('INSERT INTO wm_groupuser (groupid,user,admi) VALUES (?,?,?);', [groupid,user,admi], callback);
};

//组别删除user
module.exports.delgroupuser = function(groupid,user,callback) {
	console.log('delgroupid='+groupid);
	console.log('deluser='+user);
	mysql_query('DELETE FROM wm_groupuser WHERE groupid=? AND user=?;', [groupid,user], callback);
};

//该组当前公司成员
module.exports.groupuserbycomp = function(groupid,comp,SearchRemark,selfadmi,callback) {
	var param=[];
	var sql ='select ta.user, ta.name, IFNULL(tb.compAlia,\'\') compAlia, IF(IFNULL(tg.user,0)=0,0,1) IsUser, tg.admi from wm_user ta '+
				'LEFT JOIN wm_comp AS tb ON ta.comp = tb.comp ' +
				'LEFT JOIN wm_groupuser tg on ta.user=tg.user and tg.groupid=? '+
				'where (ta.comp=? OR ?=2) AND IFNULL(ta.leav,0)=0 ';
	param.push(groupid,comp,selfadmi);
	if (SearchRemark!='') {
		SearchRemark = '%' + SearchRemark + '%';
		sql += 'AND (ta.userAcco LIKE ? OR ta.mobi LIKE ? OR ta.name LIKE ? OR tb.compAlia LIKE ?) ';
		param.push(SearchRemark, SearchRemark, SearchRemark, SearchRemark);
	}
	if (SearchRemark==''&&selfadmi==2) {
		sql += 'AND 1>2 ';
	}
	sql += 'ORDER BY tb.compAlia, ta.name, ta.`user`;';
	mysql_query(sql, param, callback);
};

module.exports.getTypegroupuse = function(groupid,comp,callback) {
	var param=[];
	var sql ='select ta.legalexpertsitem  from wm_legalexpertsitem ta '+
				'left join wm_groupuser tb on ta.groupid=tb.groupid '+
				'where ta.groupid=?;';
	param.push(groupid,comp);
	mysql_query(sql, param, callback);
}

module.exports.getEType = function(groupid,user,callback) {
	var param=[];
	var sql ='select ta.legalexpertsitem ID, \'LE\' EType, \'[帮帮法务]\' ETypeName, \'legalexpertsS\' page, ts.range content, ta.createtime, '+
				'NOW() currDate, tr.compAlia sendcompAlia, tr.name sendname, tr.posi sendposi, 0 unshowuser from wm_legalexpertsitem ta '+
				'left join wm_legalexperts ts on ts.legalexperts = ta.legalexperts '+
				'left join v_user tr on tr.user = ? '+
				'where ta.groupid=? '+
				'union all '+
				'select ta.spotgoodschat ID, \'SP\' EType, \'[平台通知]\' ETypeName, \'SpotC\' page, ts.theme content, ta.createtime, '+
				'NOW() currDate, tr.compAlia sendcompAlia, tr.name sendname, tr.posi sendposi, 0 unshowuser from wm_spotgoodschat ta '+
				'left join wm_spotgoods ts on ts.spotgoods = ta.spotgoods '+
				'left join v_user tr on tr.user = ? '+
				'where ta.groupid=? '+
				'union all '+
				'select ta.marketchat ID, \'JS\' EType, \'[帮帮集市]\' ETypeName, \'MarS\' page, ts.theme content, ta.createtime, '+
				'NOW() currDate, tr.compAlia sendcompAlia, tr.name sendname, tr.posi sendposi, 0 unshowuser from wm_marketchat ta '+
				'left join wm_market ts on ts.market = ta.market '+
				'left join v_user tr on tr.user = ? '+
				'where ta.groupid=? '+
				'union all '+
				'select ta.market ID, \'QJS\' EType, \'[帮帮集市]\' ETypeName, \'MarS\' page, ta.theme content, ta.creatTime createtime, '+
				'NOW() currDate, tr.compAlia sendcompAlia, tr.name sendname, tr.posi sendposi, 0 unshowuser from wm_market ta '+
				'left join v_user tr on tr.user = ? '+
				'where ta.groupid=? '+
				'union all '+
				'select ta.recruitmentchat ID, \'RC\' EType, \'[帮帮直聘]\' ETypeName, \'recruitS\' page, td.hiringName content, ta.createtime, '+
				'NOW() currDate, tr.compAlia sendcompAlia, tr.name sendname, tr.posi sendposi, ta.user unshowuser from wm_recruitmentchat ta '+
				'left join wm_recruitment ts on ts.recruitment = ta.recruitment '+
				'left join wm_hiring td ON ts.hiring = td.hiring '+
				'left join v_user tr on tr.user = ? '+
				'where ta.groupid=? '+
				'union all '+
				'select ta.exhibitionitem ID, \'EXM\' EType, \'[天天沙龙]\' ETypeName, \'exhibitionS\' page, ts.content, ta.acdatetime createtime, '+
				'NOW() currDate, tr.compAlia sendcompAlia, tr.name sendname, tr.posi sendposi, 0 unshowuser from wm_exhibitionitem ta '+
				'left join wm_exhibition ts on ts.exhibition = ta.exhibition '+
				'left join v_user tr on tr.user = ? '+
				'where ta.groupid=? '+
				'union all '+
				'select ta.advantagechat ID, \'YJ\' EType, \'[帮帮订舱]\' ETypeName, \'AdvS\' page, CONCAT(te.servName, \'-\', IF(ts.serv=3,tf.code3,tf.code5), \'-\', IF(ts.serv=3,th.code3,th.code5) ) content, ta.createtime, '+
				'NOW() currDate, tr.compAlia sendcompAlia, tr.name sendname, tr.posi sendposi, 0 unshowuser from wm_advantagechat ta '+
				'left join wm_advantage ts on ts.advantage = ta.advantage '+
				'left join v_user tr on tr.user = ? '+
				'left join wm_serv te on ta.serv = te.serv ' +
				'left join wm_port tf on ta.depaPort = tf.port ' +
				'left join wm_port th on ta.destPort = th.port ' +
				'where ta.groupid=? '+
				'union all '+
				'select ta.contchat ID, \'FW\' EType, \'[帮帮地面服务]\' ETypeName, \'ConS\' page, CONCAT(te.servName, \'-\', tf.name, \'-\', tg.code5) content, ta.createtime, '+
				'NOW() currDate, tr.compAlia sendcompAlia, tr.name sendname, tr.posi sendposi, 0 unshowuser from wm_contchat ta '+
				'left join wm_cont ts on ts.cont = ta.cont '+
				'left join v_user tr on tr.user = ? '+
				'left join wm_serv te on ts.serv = te.serv ' +
				'left join wm_servOpti tf on ts.servOpti = tf.servOpti ' +
				'left join wm_port tg on ts.port = tg.port ' +
				'where ta.groupid=? '+
				'union all '+
				'select ta.userchat ID, \'VIP\' EType, \'[社交&云展会]\' ETypeName, \'VIPS\' page, CONCAT(tf.name, \'-\', tg.code5) content, ta.createtime, '+
				'NOW() currDate, tr.compAlia sendcompAlia, tr.name sendname, tr.posi sendposi, 0 unshowuser from wm_userchat ta '+
				'left join v_user ts on ts.user = ta.user '+
				'left join v_user tr on tr.user = ? '+
				'left join wm_indu tf ON ts.indu = tf.indu '+
				'left join wm_port tg on ts.port = tg.port '+
				'where ta.groupid=? '+
				'union all '+
				'select ta.cususerchat ID, \'CUS\' EType, \'[找客户]\' ETypeName, \'CUS\' page, CONCAT(te.servName, \'-\', IF(ta.serv=3,tf.code3,tf.code5), \'-\', IF(ta.serv=3,th.code3,th.code5) ) content, ta.createtime, '+
				'NOW() currDate, tr.compAlia sendcompAlia, tr.name sendname, tr.posi sendposi, 0 unshowuser from wm_cususerchat ta '+
				'left join v_user tr on tr.user = ? '+
				'left join wm_serv te on ta.serv = te.serv ' +
				'left join wm_port tf on ta.depaPort = tf.port ' +
				'left join wm_port th on ta.destPort = th.port ' +
				'where ta.groupid=? '+
				'union all '+
				'select ta.simprepl ID, \'RE\' EType, \'[帮帮竞标]\' ETypeName, \'SReplScanC\' page, CONCAT(te.servName, \'-\', IF(ts.serv=3,tf.code3,tf.code5), \'-\', IF(ts.serv=3,th.code3,th.code5) ) content, ta.replTime createtime, '+
				'NOW() currDate, tr.compAlia sendcompAlia, tr.name sendname, tr.posi sendposi, 0 unshowuser from wm_simprepl ta '+
				'left join wm_simpenqu ts on ts.simpenqu = ta.simpenqu '+
				'left join v_user tr on tr.user = ? '+
				'left join wm_serv te on ts.serv = te.serv ' +
				'left join wm_port tf on ts.depaPort = tf.port ' +
				'left join wm_port th on ts.destPort = th.port ' +
				'where ta.groupid=? '+
				'union all '+
				'select ta.oneByone ID, \'ONE\' EType, \'[帮帮对接]\' ETypeName, \'OneByoneScan\' page, CONCAT(IFNULL(te.servName,\'\'), IF(te.servType in (1,3), \'-\',\'\'), IF(ta.serv=3,IFNULL(tf.code3,\'\'),IFNULL(tf.code5,\'\')), IF(te.servType in (1,3), \'-\',\'\'), IF(ta.serv=3,IFNULL(th.code3,\'\'),IFNULL(th.code5,\'\')), IF(te.servType in (2), \'-\',\'\'), IFNULL(tp.name,\'\'),IF(te.servType in (2), \'-\',\'\'), IFNULL(tg.code5,\'\') ) content, ta.enquTime createtime, '+
				'NOW() currDate, tr.compAlia sendcompAlia, tr.name sendname, tr.posi sendposi, 0 unshowuser from wm_oneByone ta '+
				'left join v_user tr on tr.user = ? '+
				'left join wm_serv te on ta.serv = te.serv ' +
				'left join wm_port tf on ta.depaPort = tf.port ' +
				'left join wm_port th on ta.destPort = th.port ' +
				'left join wm_servOpti tp on ta.servOpti = tp.servOpti ' +
				'left join wm_port tg on ta.port = tg.port ' +
				'where ta.groupid=?'+
				
				'union all '+
				'select ta.selfrepl ID, \'SEN\' EType, \'[自助询价]\' ETypeName, \'SENS\' page, CONCAT(te.servName, \'-\', IF(ts.serv=3,tf.code3,tf.code5), \'-\', IF(ts.serv=3,th.code3,th.code5) ) content, ta.createtime, '+
				'NOW() currDate, tr.compAlia sendcompAlia, tr.name sendname, tr.posi sendposi, 0 unshowuser from wm_selfrepl ta '+
				'left join wm_selfenqu ts on ts.selfenqu = ta.selfenqu '+
				'left join v_user tr on tr.user = ? '+
				'left join wm_serv te on ts.serv = te.serv ' +
				'left join wm_port tf on ts.depaPort = tf.port ' +
				'left join wm_port th on ts.destPort = th.port ' +
				'where ta.groupid=? '+
				
				'union all '+
				'select ta.follow ID, \'FOL\' EType, \'[关注]\' ETypeName, \'FOLS\' page, IFNULL(ta.groupname,\'\') content, ta.createtime, '+
				'NOW() currDate, tr.compAlia sendcompAlia, tr.name sendname, tr.posi sendposi, 0 unshowuser from wm_follow ta '+
				'left join v_user tr on tr.user = ? '+
				'where ta.groupid=?;';
	param.push(user,groupid,user,groupid,user,groupid,user,groupid,user,groupid,user,groupid,user,groupid,user,groupid,user,groupid,user,groupid,user,groupid,user,groupid,user,groupid,user,groupid);
	mysql_query(sql, param, callback);
}

//更新时间
module.exports.chgupdateTime = function(ID, lastuser, EType, callback) {
	console.log('ID='+ID);
	console.log('lastuser='+lastuser);
	console.log('EType='+EType);
	if (EType=='YJ') {
		mysql_query('update wm_advantagechat set updateTime = Now(), lastuser=? where advantagechat=?;',[lastuser,ID], callback);
	} else if (EType=='FW') {
		mysql_query('update wm_contchat set updateTime = Now(), lastuser=? where contchat=?;',[lastuser, ID], callback);
	} else if (EType=='VIP') {
		mysql_query('update wm_userchat set updateTime = Now(), lastuser=? where userchat=?;',[lastuser,ID], callback);
	} else if (EType=='CUS') {
		mysql_query('update wm_cususerchat set updateTime = Now(), lastuser=? where cususerchat=?;',[lastuser,ID], callback);
	} else if (EType=='ONE') {
		mysql_query('update wm_oneByone set updateTime = Now(), lastuser=? where oneByone=?;',[lastuser, ID], callback);
	} else if (EType=='LE') {
		mysql_query('update wm_legalexpertsitem set updateTime = Now() where legalexpertsitem=?;',[ID], callback);
	} else if (EType=='RE') {
		mysql_query('update wm_recruitmentchat set updateTime = Now() where recruitmentchat=?;',[ID], callback);
	} else if (EType=='SP') {
		mysql_query('update wm_spotgoodschat set updateTime = Now(), lastuser=? where spotgoodschat=?;',[lastuser,ID], callback);
	} else if (EType=='JS') {
		mysql_query('update wm_marketchat set updateTime = Now(), lastuser=? where marketchat=?;',[lastuser,ID], callback);
	} else if (EType=='QJS') {
		mysql_query('update wm_market set updateTime = Now(), groupCount=groupCount+1 where market=?;',[ID], callback);
	} else if (EType=='FOL') {
		mysql_query('update wm_follow set updateTime = Now() where follow=?;',[ID], callback);
	} else if (EType=='FOL') {
		mysql_query('update wm_selfrepl set updateTime = Now(), replTime=IF(IFNULL(replTime,\'\')=\'\', NOW(), replTime) where selfrepl=?;',[ID], callback);
	}
}

module.exports.getgroupuserBysendTol = function(groupid,user,callback) {
	var param=[];
	var sql ='select IF(IFNULL(ta.admi,0)>0,IFNULL(ta.admi,0),0) selfadmi, IFNULL(ta.groupname,\'\') groupname '+ 
			'from wm_groupuser ta '+
			'where (ta.groupid = ?) and IFNULL(ta.user,0)=? '+
			'order by IFNULL(ta.admi,0) desc Limit 1;';
	param.push(groupid,user);
	mysql_query(sql, param, callback);
}

module.exports.getgroupuserBysend = function(groupid,user,callback) {
	var param=[];
	var sql ='SELECT ta.user, tb.userAcco, tb.name, IFNULL(tb.compName,\'\') compName, IFNULL(tb.compAlia,\'\') compAlia, IFNULL(tb.posi,\'\') posi, IFNULL(ta.groupname,\'\') groupname, IFNULL(tw.follow,0) followed, '+
			'IFNULL(tb.headlogostr,\'\') headlogostr, IFNULL(tb.wxtoken,\'\') wxtoken, IFNULL(tb.wshowname,\'\') wshowname, IFNULL(ta.admi,0) admi, IFNULL(tb.IsBangdMail,0) IsBangdMail, '+ 
			'IFNULL(tj.sex,\'\') sex, IF(IFNULL(tj.bornyear,0)>0,CONCAT(YEAR(Now())-IFNULL(tj.bornyear,0),\'岁\'),\'\') oldyear, IF(IFNULL(ta.admi,0)>0 and IFNULL(ta.user,0)=?,1,0) selfadmi, '+
			'IFNULL(tb.WmbbplatUser,0) WmbbplatUser, IFNULL(tp.name,\'\') wmbbname, IFNULL(tp.email,\'\') wmbbemail, IFNULL(tp.mobi,\'\') wmbbmobi, IFNULL(tp.QRCodestr,\'\') wmbbQRCodestr '+
			'FROM wm_groupuser ta '+
			'LEFT JOIN v_user tb on ta.user = tb.user '+
			'LEFT JOIN wm_follow tw on ta.user = tw.followeduser AND tw.followuser=? AND tw.groupEnble=1 '+
			'LEFT JOIN wm_jobwant tj ON tb.wxtoken = tj.wxtoken '+
			'LEFT JOIN wm_platUser tp ON tb.WmbbplatUser = tp.platUser '+
			'where (ta.groupid = ?) '+
			'order by IFNULL(ta.admi,0) DESC, ta.groupuser ASC;';
	param.push(user,user,groupid);
	mysql_query(sql, param, callback);
}

module.exports.editgroupnamebyuser = function(groupid,user,groupname,callback) { 
	var param=[];
	var sql ='update wm_groupuser set groupname=? where groupid=? and user=?;';
	param.push(groupname,groupid,user);
	mysql_query(sql, param, callback);
}

