'use strict';

var wmbbuserModel = require('../../../models/wmbbusers.js');
var followModel = require('../../../models/follow.js');
var chatModel = require('../../../models/chat.js');
var request = require('request');

var SendCreat = function (callback) {
	const options = {
		method: 'POST',
		//url: 'http://im.codefire.cn/api/group/create',
		url: 'http://creatlink.wumaobang.com/api/group/create',
		headers: {
			token: '7543dcbd40e31922a8deeefe4b4dac2c',
			'content-type': 'multipart/form-data; boundary=---011000010111000001101001'
		},
		formData: {nickname: '物贸帮帮', bio: 'WMBB', leader: '', avatar: ''}
	};
	request(options, callback);	
};

module.exports = function(router) {
	router.get('/', function(req, res) {
		var user,VIPType;
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result,userinfo) {
			if (result) {
				user=userinfo.user;
				VIPType=userinfo.VIPType;
					//res.end('{"err":false,"errMsg":"","followCount":' + countresult[0].followCount + ',"MaxCount":' + countresult[0].MaxCount + '}');
					if (req.query.follow) {
						followModel.getfollowusercounts(user, VIPType, function(err,countresult){
							console.log('followCount='+countresult[0].followCount);
							console.log('MaxCount='+countresult[0].MaxCount);
							followModel.getfollowusers(req.query.followuser,req.query.name,req.query.followgroup,function(err, followuserresult) {
								res.end('{"err":false,"errMsg":"","rowCount":' + followuserresult.length 
								+ ',"followCount":'+ countresult[0].followCount + ',"MaxCount":' + countresult[0].MaxCount
								+ ',"rows":' + JSON.stringify(followuserresult) + '}');
							});
						});
					}
					if (req.query.followed) {
						followModel.getfollowedusercounts(user,  function(err,countresult){
							followModel.getusersbyfollow(req.query.followeduser,req.query.name,req.query.followgroup,function(err, followeduserresult) {
								res.end('{"err":false,"errMsg":"","rowCount":' + followeduserresult.length 
								+ ',"followedCount":'+ countresult[0].followedCount 
								+ ',"rows":' + JSON.stringify(followeduserresult) + '}');
							});
						});
					}
					if (req.query.eachother) {
						followModel.geteachotherfollowcounts(user,  function(err,countresult){
							followModel.geteachotherfollow(req.query.followuser,req.query.name,req.query.followgroup,function(err, eachotherresult) {
								res.end('{"err":false,"errMsg":"","rowCount":' + eachotherresult.length 
								+ ',"eachotherCount":'+ countresult[0].eachotherCount 
								+ ',"rows":' + JSON.stringify(eachotherresult) + '}');
							});
						});
					}
					if (req.query.groupbyuser) {
						followModel.Getfollowgroup(req.query.followuser,req.query.followeduser,function(err, groupbyuserresult) {
							res.end('{"err":false,"errMsg":"","rowCount":' + groupbyuserresult.length 
							+ ',"rows":' + JSON.stringify(groupbyuserresult) + '}');
						});
					}
			} 
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});
	
	router.post('/GROUP/', function(req, res) {
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				followModel.exitsfollowgroup(req.body.followuser,req.body.followgroupname,function(err,followgroupresult){
					console.log('followgroupresult='+JSON.stringify(followgroupresult));
					if (followgroupresult.length>0) {
						res.end('{"err":true,"errMsg":"组名已存在。"}');
					} else {
						followModel.newfollowgroup(req.body.followuser, req.body.followgroupname, function(err,newfollowgroupresult){
							console.log('newfollowgroupresult='+JSON.stringify(newfollowgroupresult));
							if (!err) {
								res.end('{"err":false,"errMsg":"","followgroup":' +newfollowgroupresult.insertId + '}');
							} else {
								res.end('{"err":true,"errMsg":"添加失败。"}');
							}
						});
					}
				});
			}
		});
	});
	
	router.post('/FOLLOW/', function(req, res) {
		var follow,groupid,VIPType;
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result,userinfo) {
			if (result) {
				VIPType=userinfo.VIPType;
				followModel.getfollowusercounts(req.body.followuser, VIPType, function(err,countresult){
					console.log('followCount='+countresult[0].followCount);
					console.log('MaxCount='+countresult[0].MaxCount);
					if (countresult.length>0&&countresult[0].followCount<countresult[0].MaxCount) {
						followModel.exitsfollow(req.body.followuser, req.body.followeduser,function(err,followresult){
							console.log(1);
							console.log('followresult='+JSON.stringify(followresult));
							if (followresult.length>0) {
								follow=followresult[0].follow;
								if (followresult[0].groupEnble==0) {
									followModel.EditfollowEnble(follow,1,function(err,followEnbleresult){
										res.end('{"err":false,"errMsg":"","follow":' +follow + '}');
									});
								} else {
									res.end('{"err":true,"errMsg":"已关注","follow":' +follow + '}');
								}
							} else {
								console.log(2);
								followModel.exitsfollow(req.body.followeduser, req.body.followuser,function(err,followedresult){
									if (followedresult.length>0) {
										console.log(3);
										groupid=followedresult[0].groupid;
										//newfollow
										followModel.newfollow(req.body.followuser,req.body.followeduser,groupid,function(err,newfollowresult){
											res.end('{"err":false,"errMsg":"","follow":' +newfollowresult.insertId + ',"groupid":'+groupid+ '}');
										});
									} else {
										console.log(4);
										SendCreat(function (error, response, body){
											groupid=JSON.parse(body).data.group_id;
											if (response.statusCode==200) {
												followModel.newfollow(req.body.followuser,req.body.followeduser,groupid,function(err,newfollowresult){
													console.log('newfollowresult='+JSON.stringify(newfollowresult));
													chatModel.newgroupuser(groupid,req.body.followeduser,1);
													chatModel.newgroupuser(groupid,req.body.followuser,1);
													res.end('{"err":false,"errMsg":"","follow":' +newfollowresult.insertId + ',"groupid":'+groupid+ '}');
												});
											} else {
												res.end('{"err":true,"errMsg":"关注失败"}');
											}
										});
									}
								});
							}
						});						
					} else {
						res.end('{"err":true,"errMsg":"可关注人数已达上限"}');
					}
				});
			}
		});
	});	

	router.put('/UNFOLLOW/:follow/', function(req, res) {
		var follow,VIPType;
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result,userinfo) {
			if (result) {
				follow=req.params.follow;
				followModel.exitsfollow(req.body.followuser, req.body.followeduser,function(err,followresult){
					console.log(1111);
					if (followresult.length>0) {
						console.log('followresult='+JSON.stringify(followresult));
						if (followresult[0].groupEnble==1) {
							followModel.EditfollowEnble(follow,0,function(err,followEnbleresult){
								console.log('followEnbleresult='+JSON.stringify(followEnbleresult));
								res.end('{"err":false,"errMsg":"","follow":' +follow + '}');
							});
						} else {
							res.end('{"err":true,"errMsg":"已取关","follow":' +follow + '}');
						}
					} else {
						res.end('{"err":true,"errMsg":"已取关","follow":' +follow + '}');
					}
				});
			}
		});
	});
	
	router.put('/BACKFOLLOW/:follow/', function(req, res) {
		var follow,VIPType;
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result,userinfo) {
			if (result) {
				VIPType=userinfo.VIPType;
				follow=req.params.follow;
				followModel.getfollowusercounts(req.body.followuser, VIPType, function(err,countresult){
					console.log('followCount='+countresult[0].followCount);
					console.log('MaxCount='+countresult[0].MaxCount);
					if (countresult.length>0&&countresult[0].followCount<countresult[0].MaxCount) {
						followModel.exitsfollow(req.body.followuser, req.body.followeduser,function(err,followresult){
							if (followresult.length>0) {
								if (followresult[0].groupEnble==0) {
									followModel.EditfollowEnble(follow,1,function(err,followEnbleresult){
										res.end('{"err":false,"errMsg":"","follow":' +follow + '}');
									});
								} else {
									res.end('{"err":true,"errMsg":"已恢复","follow":' +follow + '}');
								}
							} else {
								res.end('{"err":true,"errMsg":"不存在","follow":' +follow + '}');
							}
						});
					} else {
						res.end('{"err":true,"errMsg":"可关注人数已达上限"}');
					}
				});
			}
		});
	});
	
	router.put('/REMARK/:follow/', function(req, res) {
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				followModel.Editfollowgroupname(req.params.follow, req.body.groupname, function(err,Editfollowgroupnameresult) {
					if (!err) {
						res.end('{"err":false,"errMsg":"","follow":' +req.params.follow + '}');
					} else {
						res.end('{"err":true,"errMsg":"修改失败"}');
					}
				});
			}
		});
	});
	
	router.put('/CHGROUP/:follow/', function(req, res) {
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				followModel.Editfollowgroup(req.params.follow, req.body.followgroup, function(err,Editfollowgroupresult) {
					if (!err) {
						res.end('{"err":false,"errMsg":"","follow":' +req.params.follow + '}');
					} else {
						res.end('{"err":true,"errMsg":"修改失败"}');
					}
				});
			}
		});
	});
	
	router.get('/Chat/:follow/', function(req, res) {
		var user;
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result,userinfo) {
			user=userinfo.user;
			if (result) {
				followModel.getfollowchat(req.params.follow, user, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","follow":' + JSON.stringify(result[0]) + '}');
					}
					else {
						res.end('{"err":true,"errMsg":"不存在。"}');
					}
				});
			}
		});
	});
	
}
